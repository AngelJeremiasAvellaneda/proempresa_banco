# 🌐 Frontend — Financiera Proempresa Perú

Portal web integrado de **Home Banking** (clientes) y **Core Bancario** (operadores internos).  
Construido con React 19 · Vite · Material UI · Redux Toolkit · React Hook Form.

---

## Stack Tecnológico

| Tecnología | Uso |
|-----------|-----|
| React 19 | UI framework |
| Vite 5 | Build tool / dev server |
| Material UI 5 | Sistema de diseño |
| Redux Toolkit | Estado global |
| React Router 6 | Navegación SPA |
| React Hook Form | Formularios |
| Axios | HTTP client |
| Chart.js + react-chartjs-2 | Gráficos |
| react-toastify | Notificaciones |

---

## Estructura del Proyecto

```
frontend-proempresa/
├── public/
├── src/
│   ├── api/               ← authApi, cuentasApi, creditosApi, reportesApi...
│   ├── assets/            ← Imágenes, íconos
│   ├── components/
│   │   ├── common/        ← KpiCard, PageHeader, StatusChip, ProempresaLogo
│   │   └── layout/        ← Navbar, Sidebar, MainLayout, CoreLayout
│   ├── pages/
│   │   ├── auth/          ← LoginPage, RegisterPage
│   │   ├── home/          ← Dashboard, Cuentas, Creditos, Transferencias...
│   │   └── core/          ← CoreDashboard, Clientes, Solicitudes, Reportes...
│   ├── routes/            ← AppRouter.jsx (protección por rol)
│   ├── store/             ← Redux store + authSlice
│   ├── theme/             ← theme.js (colores institucionales Proempresa)
│   └── main.jsx           ← Entry point
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

---

## Requisitos Previos

- Node.js ≥ 18
- npm ≥ 9
- Backend corriendo en `http://localhost:3001`

---

## Instalación

```bash
# 1. Navegar al directorio
cd frontend-proempresa

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar VITE_API_URL si el backend no corre en localhost:3001
```

---

## Variables de Entorno

```env
# .env
VITE_API_URL=http://localhost:3001/api/v1
```

---

## Iniciar en Desarrollo

```bash
npm run dev
```

Aplicación disponible en: `http://localhost:5173`

---

## Build para Producción

```bash
npm run build
npm run preview    # previsualizar build
```

---

## Módulos del Sistema

### 🏠 Home Banking (rol: CLIENTE)

| Ruta | Descripción |
|------|-------------|
| `/login` | Inicio de sesión |
| `/register` | Registro de nuevo cliente |
| `/dashboard` | Dashboard con KPIs, movimientos y créditos |
| `/cuentas` | Mis cuentas + depósitos/retiros |
| `/transferencias` | Transferencias propias y a terceros |
| `/creditos` | Mis créditos + cronograma |
| `/creditos/solicitar` | Solicitar nuevo crédito (3 pasos) |
| `/creditos/simulador` | Simulador de cuota (método francés) |
| `/notificaciones` | Centro de notificaciones |
| `/perfil` | Datos personales + cambio de contraseña |

### 🏛️ Core Bancario (rol: STAFF)

| Ruta | Roles | Descripción |
|------|-------|-------------|
| `/core/dashboard` | Todos | Dashboard ejecutivo + gráficos |
| `/core/clientes` | Asesor, Admin | Gestión de clientes (CRUD + bloqueo) |
| `/core/cuentas` | Asesor, Admin, Jefe, Gerencia | Todas las cuentas |
| `/core/solicitudes` | Asesor, Jefe, Riesgos, Comité, Admin | Pipeline de solicitudes |
| `/core/creditos` | Todos staff | Cartera completa de créditos |
| `/core/recuperaciones` | Cobranza, Admin, Gerencia | Cartera en mora + gestiones |
| `/core/reportes` | Gerencia, Admin, Riesgos | Reportes ejecutivos con gráficos |
| `/core/auditoria` | Admin, Gerencia | Log de auditoría |
| `/core/usuarios` | Admin | Gestión de usuarios y roles |

---

## Flujo de Autenticación

```
Login → JWT (15 min) + Refresh Token (cookie HttpOnly, 7 días)
         │
         ▼ Axios interceptor renueva automáticamente el JWT
         │
         ▼ Redux mantiene el estado del usuario en memoria
         │
         ▼ React Router protege rutas por rol
```

---

## Colores Institucionales

| Token | Hex | Uso |
|-------|-----|-----|
| Primary | `#1B4F72` | Azul Proempresa (botones, sidebar) |
| Secondary | `#D4A017` | Dorado (accentos, badges) |
| Light Blue | `#2E86C1` | Botones hover, links |
| Green | `#1E8449` | Éxito, créditos activos |
| Red | `#C0392B` | Error, mora alta |

---

## Cuentas Demo

| Email | Rol | Accede a |
|-------|-----|---------|
| pedro.garcia@gmail.com | CLIENTE | Home Banking (`/dashboard`) |
| asesor@proempresa.com.pe | ASESOR | Core Bancario (`/core`) |
| admin@proempresa.com.pe | ADMINISTRADOR | Core Bancario + todas las funciones |
| gerencia@proempresa.com.pe | GERENCIA | Core Bancario + reportes |
| cobranza@proempresa.com.pe | COBRANZA | Core Bancario + recuperaciones |

**Password para todas:** `Proempresa2024!`
