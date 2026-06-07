# Requerimientos Funcionales y No Funcionales
## Financiera Proempresa Perú — Sistema Integrado Core Bancario + Home Banking

---

## REQUERIMIENTOS FUNCIONALES (RF)

### RF-001: Autenticación de Usuarios
- El sistema DEBE permitir el registro de nuevos clientes con DNI, nombre, correo, teléfono y contraseña.
- El sistema DEBE emitir JWT (15 min) + Refresh Token (7 días, cookie HttpOnly) al autenticar.
- El sistema DEBE bloquear cuentas por 15 minutos tras 5 intentos fallidos consecutivos.
- El sistema DEBE soportar rotación de Refresh Token en cada renovación.
- El sistema DEBE registrar eventos de autenticación en la tabla `auditoria`.

### RF-002: Control de Acceso (RBAC)
- El sistema DEBE soportar 8 roles: CLIENTE, ASESOR, ADMINISTRADOR, JEFE_REGIONAL, RIESGOS, COMITE, GERENCIA, COBRANZA.
- El sistema DEBE devolver HTTP 401 si el JWT está ausente, expirado o es inválido.
- El sistema DEBE devolver HTTP 403 si el usuario no tiene el rol requerido.
- El ADMINISTRADOR DEBE poder asignar/revocar roles e invalidar JWT activos en ≤ 60 segundos.

### RF-003: Home Banking — Dashboard
- El sistema DEBE mostrar saldo total consolidado, productos activos, últimos 10 movimientos y créditos activos.
- El sistema DEBE mostrar alertas visuales para cuotas que venzan en los próximos 5 días.
- El sistema DEBE renderizar el dashboard en < 3 segundos bajo red normal.

### RF-004: Gestión de Cuentas de Ahorro
- El sistema DEBE soportar operaciones de depósito, retiro y transferencia.
- El sistema DEBE validar saldo disponible antes de un retiro; devolver HTTP 422 si insuficiente.
- El sistema DEBE ejecutar transferencias en transacciones atómicas (2 movimientos vinculados).
- El sistema DEBE generar PDFs de estado de cuenta con encabezado Proempresa.
- El sistema DEBE generar números de cuenta únicos de 13 dígitos.

### RF-005: Ciclo Completo de Créditos
- El sistema DEBE verificar elegibilidad antes de aceptar una solicitud (edad, DNI, estado cliente).
- El sistema DEBE calcular scoring automático con 4 variables ponderadas (ingresos 30%, antigüedad 25%, historial 30%, endeudamiento 15%).
- El sistema DEBE rechazar automáticamente solicitudes con scoring BAJO.
- El sistema DEBE asignar ruta de aprobación según monto: ASESOR (≤S/10k), JEFE_REGIONAL (≤S/30k), RIESGOS (≤S/80k), COMITE (>S/80k).
- El sistema DEBE calcular RDS y clasificarlo como Verde (<30%), Amarillo (30-50%), Rojo (>50%).
- El sistema DEBE generar cronograma completo al desembolsar (método francés).
- El desembolso DEBE ser atómico: si falla, revertir todos los cambios.

### RF-006: Motor de Recuperaciones
- El sistema DEBE ejecutar un proceso programado diario a la 1:00 AM (Lima).
- El sistema DEBE asignar bandas de mora: 1-30d=Preventiva, 31-60d=Temprana, 61-120d=Tardía, 121-179d=Judicial, ≥180d=Castigo.
- El sistema DEBE transicionar automáticamente a Judicial a los 121 días y a Castigo a los 180 días.
- El sistema DEBE notificar al área COBRANZA en transiciones Judicial y Castigo.
- El sistema DEBE permitir registrar gestiones de cobranza: LLAMADA, CORREO, VISITA, COMPROMISO_PAGO.

### RF-007: Reportes y Dashboard Ejecutivo
- El sistema DEBE calcular tasa de mora = (cartera mora / cartera total) * 100.
- El sistema DEBE exponer vistas SQL: `vw_cartera_mora`, `vw_desembolsos_periodo`, `vw_clientes_activos`.
- El sistema DEBE permitir consultas de desembolsos por rango de fechas.

### RF-008: Auditoría
- El sistema DEBE registrar operaciones sensibles: autenticación, modificación de clientes, aprobaciones, desembolsos, transferencias, cambios de rol.
- Cada registro DEBE incluir: usuario_id, acción, entidad, entidad_id, timestamp UTC, IP y resultado.
- El registro de auditoría DEBE ser asíncrono (no bloquear respuesta al cliente).

---

## REQUERIMIENTOS NO FUNCIONALES (RNF)

### RNF-001: Rendimiento
- El dashboard del cliente DEBE renderizarse en < 3 segundos con latencia de red < 100 ms.
- La API DEBE responder el 95% de las solicitudes en < 500 ms bajo carga normal.
- El proceso de mora diario DEBE completar 300 créditos en < 5 minutos.

### RNF-002: Seguridad
- Las contraseñas DEBEN almacenarse exclusivamente como hashes bcrypt (rounds ≥ 12).
- Ningún endpoint DEBE devolver contraseñas en texto plano o hasheadas.
- El sistema DEBE aplicar headers de seguridad HTTP mediante `helmet` (CSP, XSS, HSTS, etc.).
- El sistema DEBE usar consultas parametrizadas via Prisma ORM (sin concatenación SQL).
- El sistema DEBE aplicar CORS restringido al origen definido en `ALLOWED_ORIGIN`.
- El sistema DEBE aplicar rate limiting: 100 req/15min (general), 10 req/15min (auth).

### RNF-003: Disponibilidad
- El sistema DEBE estar disponible el 99% del tiempo en horario operativo (6 AM – 10 PM, Lima).
- El sistema DEBE soportar al menos 50 usuarios concurrentes sin degradación perceptible.

### RNF-004: Escalabilidad
- La arquitectura en capas DEBE permitir escalar horizontalmente el backend sin refactoring mayor.
- La base de datos DEBE soportar al menos 500 clientes, 1000 cuentas y 300 créditos sin degradación.

### RNF-005: Mantenibilidad
- El código DEBE seguir la arquitectura Routes → Controllers → Services → Repositories.
- Los controllers NO DEBEN contener consultas directas a la base de datos.
- Cada capa DEBE tener responsabilidad única y claramente definida.
- El código DEBE tener comentarios en funciones críticas de negocio.

### RNF-006: Usabilidad
- El frontend DEBE ser responsivo para 320px (móvil), 768px (tablet) y 1280px (escritorio).
- La interfaz DEBE usar los colores y branding institucionales de Proempresa.
- El sistema DEBE mostrar mensajes de error descriptivos y accionables al usuario.
- El sistema DEBE mostrar indicadores de carga durante operaciones asíncronas.

### RNF-007: Portabilidad y Despliegue
- El backend DEBE configurarse exclusivamente mediante variables de entorno (sin valores hardcoded).
- El sistema DEBE incluir archivo `.env.example` documentado con todas las variables requeridas.
- El sistema DEBE poder instalarse desde cero con los scripts SQL y el comando `npm run seed`.

### RNF-008: Integridad de Datos
- Las operaciones financieras (depósito, retiro, transferencia, desembolso) DEBEN ser atómicas.
- Si cualquier paso de una operación atómica falla, DEBE revertirse completamente (rollback).
- El saldo disponible de una cuenta NUNCA DEBE ser mayor al saldo total.
- El saldo capital de un crédito NUNCA DEBE ser negativo.

### RNF-009: Trazabilidad
- Toda operación financiera DEBE generar un registro en `movimientos` con referencia al usuario y canal.
- Toda transición de banda de mora DEBE registrarse en `recuperaciones`.
- Todo cambio de rol DEBE registrarse en `auditoria`.

### RNF-010: Compatibilidad
- El frontend DEBE funcionar correctamente en los últimos 2 versiones de Chrome, Firefox, Safari y Edge.
- La API DEBE estar documentada en OpenAPI 3.0 y accesible en `/api/v1/docs`.
- La colección Postman DEBE incluir al menos un ejemplo por cada endpoint principal.
