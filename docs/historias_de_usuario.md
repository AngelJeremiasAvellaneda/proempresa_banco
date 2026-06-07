# Historias de Usuario — Financiera Proempresa Perú

## Épica 1: Autenticación y Seguridad

### HU-01 — Registro de Cliente
**Como** visitante del portal  
**Quiero** crear una cuenta con mis datos personales  
**Para** acceder a Home Banking y gestionar mis productos financieros  

**Criterios de Aceptación:**
- El formulario solicita: DNI (8 dígitos), nombre completo, correo, teléfono y contraseña
- La contraseña se almacena con bcrypt (rounds ≥ 12)
- Si el DNI o correo ya existe, el sistema devuelve HTTP 409 sin revelar cuál campo está duplicado
- Al registrarse exitosamente, el usuario recibe rol CLIENTE y HTTP 201

**Estimación:** 3 puntos  
**Prioridad:** Alta

---

### HU-02 — Inicio de Sesión
**Como** usuario registrado  
**Quiero** ingresar con mi correo y contraseña  
**Para** acceder a mis productos de forma segura  

**Criterios de Aceptación:**
- Se emite JWT de acceso (15 min) y Refresh Token en cookie HttpOnly (7 días)
- Tras 5 intentos fallidos, la cuenta se bloquea 15 minutos
- El sistema registra cada intento en la tabla `auditoria`
- Si el usuario es CLIENTE, redirige a `/dashboard`; si es STAFF, a `/core/dashboard`

**Estimación:** 3 puntos  
**Prioridad:** Alta

---

### HU-03 — Renovación de Token
**Como** usuario autenticado  
**Quiero** que mi sesión se renueve automáticamente  
**Para** no tener que volver a ingresar credenciales cada 15 minutos  

**Criterios de Aceptación:**
- El Refresh Token se rota en cada renovación
- Si el Refresh Token fue revocado o expiró, la sesión termina y se borra la cookie
- El proceso es transparente al usuario

**Estimación:** 2 puntos  
**Prioridad:** Alta

---

### HU-04 — Cambio de Contraseña
**Como** usuario autenticado  
**Quiero** cambiar mi contraseña desde mi perfil  
**Para** mantener la seguridad de mi cuenta  

**Criterios de Aceptación:**
- Solicita contraseña actual para verificar identidad
- La nueva contraseña debe tener mínimo 8 caracteres, una mayúscula y un número
- Al cambiar la contraseña, todos los Refresh Tokens activos del usuario son revocados
- La operación queda registrada en auditoría

**Estimación:** 2 puntos  
**Prioridad:** Media

---

## Épica 2: Home Banking — Cuentas de Ahorro

### HU-05 — Consulta de Cuentas
**Como** CLIENTE autenticado  
**Quiero** ver todas mis cuentas de ahorro con saldo y últimos movimientos  
**Para** conocer mi situación financiera de un vistazo  

**Criterios de Aceptación:**
- Se muestran número de cuenta, tipo, saldo disponible, saldo total y moneda
- Las cuentas inactivas o cerradas no se listan en Home Banking
- El dashboard muestra los últimos 10 movimientos consolidados

**Estimación:** 2 puntos  
**Prioridad:** Alta

---

### HU-06 — Depósito y Retiro
**Como** CLIENTE autenticado  
**Quiero** realizar depósitos y retiros en mis cuentas  
**Para** gestionar mi dinero desde casa  

**Criterios de Aceptación:**
- El depósito acredita el monto y registra el movimiento en `movimientos`
- Un retiro con monto mayor al saldo disponible devuelve HTTP 422 "Saldo insuficiente"
- Cada operación es atómica: si falla, se revierte completamente
- El saldo actualizado se devuelve en la respuesta

**Estimación:** 3 puntos  
**Prioridad:** Alta

---

### HU-07 — Transferencias
**Como** CLIENTE autenticado  
**Quiero** transferir dinero entre mis cuentas y a cuentas de terceros  
**Para** mover fondos sin ir a una agencia  

**Criterios de Aceptación:**
- Entre cuentas propias: débito + crédito en una sola transacción atómica con 2 movimientos vinculados
- A terceros: verifica que la cuenta destino exista antes de ejecutar el débito
- Si la cuenta destino no existe: HTTP 404 sin débito previo
- El cliente origen recibe notificación en la tabla `notificaciones`

**Estimación:** 4 puntos  
**Prioridad:** Alta

---

### HU-08 — Estado de Cuenta PDF
**Como** CLIENTE autenticado  
**Quiero** descargar mi estado de cuenta en PDF por un período específico  
**Para** tener un comprobante oficial de mis operaciones  

**Criterios de Aceptación:**
- El PDF incluye encabezado con logo Proempresa, número de cuenta, período, tabla de movimientos y saldo final
- El cliente especifica `desde` y `hasta` en formato YYYY-MM-DD
- Se genera como archivo descargable con `Content-Disposition: attachment`

**Estimación:** 3 puntos  
**Prioridad:** Media

---

## Épica 3: Home Banking — Créditos

### HU-09 — Simulador de Crédito
**Como** CLIENTE autenticado o visitante  
**Quiero** simular mi cuota mensual antes de solicitar un crédito  
**Para** tomar una decisión informada  

**Criterios de Aceptación:**
- El simulador recibe monto, plazo y TEA
- Calcula cuota mensual con el método francés: `cuota = monto * (TM*(1+TM)^n)/((1+TM)^n-1)`
- Devuelve cuota mensual, total a pagar, total interés y primeras 3 cuotas del cronograma

**Estimación:** 2 puntos  
**Prioridad:** Alta

---

### HU-10 — Solicitud de Crédito
**Como** CLIENTE autenticado  
**Quiero** solicitar un crédito completando un formulario de 3 pasos  
**Para** obtener financiamiento para mi negocio o necesidad personal  

**Criterios de Aceptación:**
- Verifica elegibilidad: edad ≥ 18 años, DNI válido (8 dígitos), cliente activo, sin solicitudes pendientes activas
- Calcula scoring automático con 4 variables ponderadas (ingresos 30%, antigüedad 25%, historial 30%, endeudamiento 15%)
- Si scoring = BAJO, la solicitud se rechaza automáticamente y se notifica al cliente
- La ruta de aprobación se asigna automáticamente según el monto
- El estado inicial es PENDIENTE; el cliente puede ver el avance desde Home Banking

**Estimación:** 5 puntos  
**Prioridad:** Alta

---

### HU-11 — Cronograma de Pagos
**Como** CLIENTE con crédito activo  
**Quiero** ver el cronograma completo de mis cuotas  
**Para** planificar mis pagos y conocer el estado de cada cuota  

**Criterios de Aceptación:**
- Muestra número de cuota, fecha de vencimiento, capital, interés, seguro, cuota total y saldo pendiente
- Diferencia cuotas PAGADAS, PENDIENTES y VENCIDAS con colores/estados
- La barra de progreso muestra el porcentaje pagado del crédito

**Estimación:** 2 puntos  
**Prioridad:** Alta

---

## Épica 4: Core Bancario — Evaluación y Aprobación

### HU-12 — Evaluación Crediticia
**Como** ASESOR  
**Quiero** revisar el scoring y RDS de cada solicitud  
**Para** tomar una decisión de crédito basada en datos objetivos  

**Criterios de Aceptación:**
- El scoring muestra: puntaje total (0-100), clasificación (BAJO/MEDIO/ALTO) y desglose por variable
- El RDS muestra: porcentaje del ingreso comprometido con semáforo (Verde <30%, Amarillo 30-50%, Rojo >50%)
- RDS Rojo marca la solicitud como "observada" y requiere justificación del ASESOR

**Estimación:** 3 puntos  
**Prioridad:** Alta

---

### HU-13 — Aprobación por Niveles
**Como** ASESOR / JEFE_REGIONAL / RIESGOS / COMITE  
**Quiero** aprobar o rechazar solicitudes en mi nivel de autorización  
**Para** garantizar el control escalonado de riesgos  

**Criterios de Aceptación:**
- Ruta automática: ≤S/10k → ASESOR, ≤S/30k → JEFE_REGIONAL, ≤S/80k → RIESGOS, >S/80k → COMITE
- Si un usuario intenta aprobar fuera de su rango, el sistema devuelve HTTP 403
- La aprobación registra: ID aprobador, timestamp y comentarios en `solicitudes_credito`
- El cliente recibe notificación automática del resultado

**Estimación:** 4 puntos  
**Prioridad:** Alta

---

### HU-14 — Desembolso de Crédito
**Como** ASESOR / ADMINISTRADOR  
**Quiero** ejecutar el desembolso de un crédito aprobado  
**Para** que los fondos sean acreditados y el cronograma quede generado  

**Criterios de Aceptación:**
- El desembolso es atómico: acredita cuenta + crea crédito en BD + genera cronograma completo
- Registra movimiento tipo DESEMBOLSO en `movimientos`
- Si la solicitud ya fue desembolsada: HTTP 409
- El cliente ve el nuevo crédito activo en su Home Banking inmediatamente

**Estimación:** 4 puntos  
**Prioridad:** Alta

---

## Épica 5: Core Bancario — Recuperaciones

### HU-15 — Clasificación de Mora
**Como** sistema automático (cron job)  
**Quiero** clasificar diariamente las cuotas vencidas en bandas de mora  
**Para** gestionar la cartera en riesgo de forma sistemática  

**Criterios de Aceptación:**
- Job diario 1:00 AM (Lima): evalúa todas las cuotas PENDIENTE/VENCIDA con fecha_vencimiento ≤ hoy
- Bandas: 1-30d=Preventiva, 31-60d=Temprana, 61-120d=Tardía, 121-179d=Judicial, ≥180d=Castigo
- Transición automática a Judicial a los 121 días
- Transición automática a Castigo a los 180 días
- Cada transición queda registrada en `recuperaciones`

**Estimación:** 4 puntos  
**Prioridad:** Alta

---

### HU-16 — Gestión de Cobranza
**Como** COBRANZA  
**Quiero** registrar gestiones (llamadas, correos, visitas, compromisos de pago)  
**Para** llevar un historial completo de contactos con clientes en mora  

**Criterios de Aceptación:**
- Tipos de gestión: LLAMADA, CORREO, VISITA, COMPROMISO_PAGO
- Cada gestión registra: tipo, resultado, monto comprometido, fecha de compromiso, observaciones
- El historial se muestra ordenado por fecha descendente en el Core Bancario

**Estimación:** 3 puntos  
**Prioridad:** Alta

---

## Épica 6: Core Bancario — Reportes

### HU-17 — Dashboard Ejecutivo
**Como** GERENCIA  
**Quiero** ver KPIs consolidados de cartera, mora y operaciones  
**Para** tomar decisiones estratégicas basadas en datos  

**Criterios de Aceptación:**
- KPIs: cartera total, cartera vigente, cartera mora, tasa mora, clientes activos, desembolsos del mes
- Gráfico de distribución de mora por banda (barras)
- Gráfico de solicitudes por estado (doughnut)
- Datos actualizados en tiempo real (cada consulta a la BD)

**Estimación:** 3 puntos  
**Prioridad:** Alta

---

### HU-18 — Reporte de Desembolsos
**Como** GERENCIA / JEFE_REGIONAL  
**Quiero** ver el consolidado de desembolsos por período  
**Para** analizar el ritmo de colocación de créditos  

**Criterios de Aceptación:**
- Filtro por rango de fechas (desde/hasta)
- Muestra: total desembolsado, cantidad de créditos, monto promedio
- Gráfico de línea con evolución temporal

**Estimación:** 2 puntos  
**Prioridad:** Media

---

## Épica 7: Administración del Sistema

### HU-19 — Gestión de Usuarios y Roles
**Como** ADMINISTRADOR  
**Quiero** asignar y revocar roles a los usuarios del sistema  
**Para** controlar el acceso a funcionalidades según el perfil de cada empleado  

**Criterios de Aceptación:**
- Al asignar o revocar un rol, todos los JWT activos del usuario son invalidados en ≤ 60 segundos
- Solo el ADMINISTRADOR puede realizar esta acción
- La operación queda registrada en `auditoria`

**Estimación:** 2 puntos  
**Prioridad:** Alta

---

### HU-20 — Auditoría del Sistema
**Como** ADMINISTRADOR  
**Quiero** consultar el log de auditoría con filtros por usuario, acción y fecha  
**Para** detectar anomalías y cumplir con los requisitos regulatorios  

**Criterios de Aceptación:**
- Log incluye: usuario, acción, entidad, entidad_id, timestamp UTC, IP y resultado (EXITO/FALLO)
- Filtros: usuario_id, desde, hasta
- Resultados paginados de 25 por página
- El registro de auditoría es asíncrono: no bloquea la respuesta al cliente

**Estimación:** 2 puntos  
**Prioridad:** Media
