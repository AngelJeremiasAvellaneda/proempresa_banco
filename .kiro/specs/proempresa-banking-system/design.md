# Design Document — Sistema Integrado Core Bancario + Home Banking
## Financiera Proempresa Perú

---

## Overview

Solución full-stack compuesta por dos módulos que comparten una única base de datos `bd_core_financiero` en Supabase PostgreSQL:

1. **Home Banking** — SPA React 19 para clientes finales
2. **Core Bancario** — SPA React 19 para operadores internos (ASESOR, JEFE_REGIONAL, RIESGOS, COMITE, GERENCIA, COBRANZA, ADMINISTRADOR)

La comunicación entre frontend y backend es vía API REST versionada `/api/v1` con autenticación JWT + Refresh Token.

---

## Architecture

### Backend (Node.js + Express)

```
Routes → Middlewares → Controllers → Services → Repositories → Prisma ORM → PostgreSQL
```

**Principios:**
- Controllers nunca acceden directamente a la BD
- Services contienen toda la lógica de negocio
- Repositories abstraen las consultas Prisma
- Middlewares manejan: autenticación (authenticate), autorización RBAC (authorize), rate limiting, auditoría asíncrona

```
src/
├── app.js                    # Entry point
├── config/
│   ├── database.js           # Prisma client singleton
│   ├── jwt.js                # JWT configuration
│   └── swagger.js            # OpenAPI 3.0 spec
├── controllers/
│   ├── authController.js
│   ├── clienteController.js
│   ├── creditoController.js
│   ├── cuentaController.js
│   ├── dashboardController.js
│   ├── recuperacionController.js
│   └── reporteController.js
├── middlewares/
│   ├── authenticate.js       # JWT verification → req.user
│   ├── authorize.js          # Role-based access control
│   ├── auditLogger.js        # Async audit logging
│   ├── rateLimiter.js        # express-rate-limit
│   └── errorHandler.js       # Global error handler
├── repositories/             # Prisma data access layer
├── services/                 # Business logic layer
├── modules/
│   └── cronScheduler.js      # Daily mora processing (1 AM Lima)
└── utils/
    ├── helpers.js            # Financial calculations
    ├── logger.js             # Winston logger
    └── response.js           # Standardized HTTP responses
```

### Frontend (React 19 + Vite)

```
src/
├── api/                      # Axios instances (authApi, cuentasApi, creditosApi...)
├── components/
│   ├── common/               # KpiCard, PageHeader, StatusChip, ProempresaLogo
│   └── layout/               # Navbar, Sidebar, MainLayout, CoreLayout
├── pages/
│   ├── auth/                 # LoginPage, RegisterPage
│   ├── home/                 # Home Banking pages (CLIENTE)
│   └── core/                 # Core Bancario pages (STAFF)
├── routes/                   # AppRouter with role-based protection
├── store/                    # Redux Toolkit store + authSlice
└── theme/                    # MUI theme (Proempresa institutional colors)
```

---

## Database Design

**Base de datos:** `bd_core_financiero` (PostgreSQL / Supabase)

### Tablas principales

| Tabla | Descripción |
|-------|------------|
| `usuarios` | Usuarios del sistema (todos los roles) |
| `roles` | Roles del RBAC |
| `permisos` | Permisos granulares |
| `usuarios_roles` | Asignación N:M usuario-rol |
| `roles_permisos` | Asignación N:M rol-permiso |
| `refresh_tokens` | Tokens de refresco activos/revocados |
| `clientes` | Personas naturales con productos |
| `productos` | Productos bancarios (AHORRO/CREDITO) |
| `cuentas` | Cuentas de ahorro |
| `movimientos` | Transacciones en cuentas |
| `transferencias` | Registro de transferencias |
| `solicitudes_credito` | Pipeline de solicitudes |
| `evaluaciones_credito` | Scoring + RDS por solicitud |
| `comite_credito` | Votos del comité para montos > S/80k |
| `creditos` | Créditos desembolsados activos |
| `cronogramas` | Cabecera del cronograma |
| `cuotas` | Cuotas del cronograma (método francés) |
| `recuperaciones` | Historial de transiciones de banda |
| `gestiones_cobranza` | Acciones del equipo COBRANZA |
| `auditoria` | Log inmutable de operaciones sensibles |
| `notificaciones` | Notificaciones en-app por usuario |

### Vistas SQL

| Vista | Descripción |
|-------|------------|
| `vw_cartera_mora` | Distribución por banda + porcentaje |
| `vw_desembolsos_periodo` | Desembolsos agrupados por mes |
| `vw_clientes_activos` | Clientes con sus cuentas y créditos |
| `vw_dashboard_kpis` | KPIs ejecutivos consolidados |
| `vw_cuotas_vencidas` | Cuotas vencidas por cliente |
| `vw_solicitudes_pipeline` | Estado del pipeline de créditos |

---

## Key Components

### ScoringEngine

Calcula el puntaje crediticio (0-100) con cuatro variables ponderadas:

```
score = (ingresos * 0.30) + (antigüedad * 0.25) + (historial * 0.30) + (endeudamiento_inv * 0.15)

BAJO  = score < 40   → rechazo automático
MEDIO = 40 ≤ score ≤ 69 → aprobación manual
ALTO  = score ≥ 70   → flujo estándar
```

### RDSCalculator

```
RDS = (suma_cuotas_mensuales / ingreso_mensual_neto) * 100

Verde   = RDS < 30%   → capacidad holgada
Amarillo = 30% ≤ RDS ≤ 50% → requiere análisis
Rojo    = RDS > 50%  → solicitud observada
```

### ApprovalRouter

```
monto ≤ S/10,000    → ASESOR
S/10,001-S/30,000   → JEFE_REGIONAL
S/30,001-S/80,000   → RIESGOS
monto > S/80,000    → COMITE (requiere mayoría de votos)
```

### CronScheduler (mora diaria)

```
Ejecuta: 0 1 * * * (1:00 AM, America/Lima)

1. Consulta cuotas PENDIENTE/VENCIDA con fecha_vencimiento ≤ hoy
2. Para cada cuota: calcular dias_mora = hoy - fecha_vencimiento
3. Asignar banda: 1-30=Preventiva, 31-60=Temprana, 61-120=Tardía, 121-179=Judicial, ≥180=Castigo
4. Si banda cambió: UPDATE creditos + INSERT recuperaciones
5. Si dias_mora ≥ 121: estado → JUDICIAL + notificar COBRANZA
6. Si dias_mora ≥ 180: estado → CASTIGADO
```

### FrenchMethodAmortization

```
tasa_mensual = TEA / 12
cuota = principal * (TM * (1+TM)^n) / ((1+TM)^n - 1)

Para cada cuota i:
  interes_i = saldo_i * TM
  capital_i = cuota - interes_i
  saldo_i+1 = saldo_i - capital_i
```

---

## Security Design

| Capa | Mecanismo |
|------|----------|
| Autenticación | JWT (15 min) + Refresh Token rotativo (7 días, HttpOnly cookie) |
| Autorización | RBAC middleware con roles en BD |
| Contraseñas | bcrypt, cost factor ≥ 12 |
| Rate limiting | 100 req/15min general, 10 req/15min auth |
| Headers | helmet (CSP, XSS, HSTS, X-Frame-Options) |
| CORS | Restringido a ALLOWED_ORIGIN |
| Inputs | express-validator en todos los endpoints |
| SQL | Prisma ORM con queries parametrizadas |
| Cuenta | Bloqueo 15 min tras 5 intentos fallidos |
| Auditoría | Log asíncrono de todas las operaciones sensibles |

---

## API Design

**Base URL:** `/api/v1`  
**Autenticación:** `Authorization: Bearer <access_token>`  
**Formato:** JSON (request y response)

### Respuesta estándar

```json
{
  "success": true,
  "message": "Descripción de la operación",
  "data": { ... },
  "pagination": {
    "total": 500,
    "page": 1,
    "limit": 20,
    "totalPages": 25
  }
}
```

### Grupos de endpoints

| Prefijo | Descripción |
|---------|------------|
| `/auth` | Registro, login, refresh, logout, cambio de contraseña |
| `/dashboard` | Dashboard del cliente |
| `/cuentas` | Operaciones de cuentas de ahorro |
| `/creditos` | Ciclo completo de créditos + simulador |
| `/clientes` | Gestión de clientes |
| `/recuperaciones` | Mora, cobranza, gestiones |
| `/reportes` | KPIs y reportes ejecutivos |
| `/notificaciones` | Sistema de notificaciones |
| `/admin` | Usuarios, roles, auditoría |

### Documentación

Swagger UI accesible en: `GET /api/v1/docs`

---

## Frontend Design

### Routing y Protección

```
/ → redirect a /dashboard (si CLIENTE) o /core/dashboard (si STAFF)

/login              → pública
/register           → pública

/dashboard          → protegida: CLIENTE
/cuentas            → protegida: CLIENTE
/transferencias     → protegida: CLIENTE
/creditos           → protegida: CLIENTE
/creditos/solicitar → protegida: CLIENTE
/creditos/simulador → protegida: CLIENTE
/perfil             → protegida: CLIENTE
/notificaciones     → protegida: CLIENTE

/core/dashboard       → protegida: STAFF (todos los roles internos)
/core/clientes        → protegida: ASESOR, ADMINISTRADOR, ...
/core/solicitudes     → protegida: ASESOR, JEFE_REGIONAL, RIESGOS, COMITE, ADMINISTRADOR
/core/recuperaciones  → protegida: COBRANZA, ADMINISTRADOR, GERENCIA
/core/reportes        → protegida: GERENCIA, ADMINISTRADOR, RIESGOS
/core/auditoria       → protegida: ADMINISTRADOR
/core/usuarios        → protegida: ADMINISTRADOR
```

### Paleta de Colores Institucionales

| Color | Hex | Uso |
|-------|-----|-----|
| Azul Proempresa | `#1B4F72` | Primary, sidebar, navbar |
| Dorado | `#D4A017` | Secondary, badges |
| Azul claro | `#2E86C1` | Hover states, accents |
| Verde | `#1E8449` | Éxito, activos |
| Rojo | `#C0392B` | Error, mora alta |
| Fondo | `#F5F7FA` | Background |

### Componentes Reutilizables

| Componente | Descripción |
|-----------|------------|
| `KpiCard` | Tarjeta de métrica con icono, valor, tendencia |
| `PageHeader` | Cabecera con breadcrumbs y acciones |
| `StatusChip` | Chip de estado con colores semánticos |
| `ProempresaLogo` | SVG logo institucional |
| `MainLayout` | Layout Home Banking (sidebar + navbar) |
| `CoreLayout` | Layout Core Bancario (sidebar + navbar) |

---

## Datos Semilla (Seeds)

| Entidad | Cantidad | Detalle |
|---------|---------|---------|
| Roles | 8 | CLIENTE, ASESOR, ADMINISTRADOR, JEFE_REGIONAL, RIESGOS, COMITE, GERENCIA, COBRANZA |
| Permisos | 29 | Por módulo (HOME_BANKING, CORE_BANCARIO, ADMIN) |
| Usuarios sistema | 8 | Uno por rol + cliente demo |
| Clientes | 500 | Nombres peruanos, distintos segmentos de ingreso |
| Cuentas | ~750-1000 | 1-2 cuentas por cliente |
| Créditos | 300 | ~13% en mora (bandas Preventiva a Castigo) |
| Cuotas | ~6,000-10,000 | Cronograma completo método francés |

### Distribución de Mora (~13%)
- Créditos 1-260: `banda_mora = Normal` (87%)
- Créditos 261-300: `banda_mora = Preventiva/Temprana/Tardía/Judicial/Castigo` (13%)
