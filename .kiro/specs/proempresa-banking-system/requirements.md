# Requirements Document
<!-- Sistema Integrado Home Banking + Core Bancario Ã¢â‚¬â€ PROEMPRESA -->

## Introduction

PROEMPRESA (Financiera Proempresa PerÃƒÂº) requiere una soluciÃƒÂ³n tecnolÃƒÂ³gica integrada que cubra dos grandes dominios operativos: un **Home Banking** orientado al cliente final y un **Core Bancario** orientado a los operadores internos. Ambos dominios comparten una ÃƒÂºnica base de datos relacional (`bd_core_financiero`) en Supabase PostgreSQL y se comunican a travÃƒÂ©s de una API REST versionada (`/api/v1`) construida con Node.js + Express.js. El frontend estÃƒÂ¡ desarrollado con React 19 + Vite + Material UI.

El sistema debe soportar 500 clientes, 1 000 cuentas y 300 crÃƒÂ©ditos con una tasa de mora aproximada del 13 %, y cumplir con las reglas de negocio bancarias peruanas definidas en este documento.

---

### Glosario

- **Sistema**: La soluciÃƒÂ³n integrada Home Banking + Core Bancario de PROEMPRESA.
- **Home_Banking**: MÃƒÂ³dulo de autoservicio accesible por clientes desde un navegador web.
- **Core_Bancario**: MÃƒÂ³dulo de operaciones internas accesible por personal de PROEMPRESA.
- **Auth_Service**: Servicio que gestiona autenticaciÃƒÂ³n, emisiÃƒÂ³n y renovaciÃƒÂ³n de JWT.
- **Account_Service**: Servicio que gestiona cuentas de ahorro y sus movimientos.
- **Credit_Service**: Servicio que gestiona el ciclo de vida de crÃƒÂ©ditos.
- **Scoring_Engine**: Componente que calcula la calificaciÃƒÂ³n crediticia (BAJO / MEDIO / ALTO).
- **RDS_Calculator**: Componente que calcula el Ratio De Servicio de Deuda.
- **Approval_Router**: Componente que determina la ruta de aprobaciÃƒÂ³n segÃƒÂºn el monto solicitado.
- **Recovery_Engine**: Componente que gestiona bandas de mora y transiciones automÃƒÂ¡ticas de estado.
- **Audit_Logger**: Componente que registra todas las operaciones sensibles en la tabla `auditoria`.
- **RBAC_Middleware**: Middleware que valida el rol del usuario autenticado antes de permitir acceso a un recurso.
- **CLIENTE**: Rol asignado a personas naturales con productos contratados en PROEMPRESA.
- **ASESOR**: Rol de personal de oficina que atiende clientes y aprueba crÃƒÂ©ditos hasta S/ 10 000.
- **JEFE_REGIONAL**: Rol supervisor que aprueba crÃƒÂ©ditos entre S/ 10 001 y S/ 30 000.
- **RIESGOS**: Rol del ÃƒÂ¡rea de riesgos que aprueba crÃƒÂ©ditos entre S/ 30 001 y S/ 80 000.
- **COMITE**: Rol del comitÃƒÂ© de crÃƒÂ©ditos que aprueba crÃƒÂ©ditos superiores a S/ 80 000.
- **ADMINISTRADOR**: Rol con acceso total al Core Bancario y administraciÃƒÂ³n de usuarios.
- **GERENCIA**: Rol con acceso a reportes consolidados y dashboards ejecutivos.
- **COBRANZA**: Rol del ÃƒÂ¡rea de recuperaciones que gestiona la cartera en mora.
- **JWT**: JSON Web Token usado como mecanismo de autenticaciÃƒÂ³n sin estado.
- **Refresh_Token**: Token de larga duraciÃƒÂ³n usado para renovar el JWT de acceso.
- **Scoring_BAJO**: CalificaciÃƒÂ³n crediticia que indica alto riesgo; solicitud rechazada automÃƒÂ¡ticamente.
- **Scoring_MEDIO**: CalificaciÃƒÂ³n crediticia que indica riesgo moderado; requiere aprobaciÃƒÂ³n manual.
- **Scoring_ALTO**: CalificaciÃƒÂ³n crediticia que indica bajo riesgo; flujo de aprobaciÃƒÂ³n estÃƒÂ¡ndar.
- **RDS_Verde**: RDS menor al 30 %; indica capacidad de pago holgada.
- **RDS_Amarillo**: RDS entre 30 % y 50 %; requiere anÃƒÂ¡lisis adicional.
- **RDS_Rojo**: RDS mayor al 50 %; indica sobreendeudamiento; solicitud observada.
- **Banda_Preventiva**: Mora de 1 a 30 dÃƒÂ­as de atraso.
- **Banda_Temprana**: Mora de 31 a 60 dÃƒÂ­as de atraso.
- **Banda_TardÃƒÂ­a**: Mora de 61 a 120 dÃƒÂ­as de atraso.
- **Banda_Judicial**: Mora de 121 a 179 dÃƒÂ­as de atraso; transiciÃƒÂ³n automÃƒÂ¡tica desde TardÃƒÂ­a.
- **Banda_Castigo**: Mora de 180 dÃƒÂ­as o mÃƒÂ¡s de atraso; transiciÃƒÂ³n automÃƒÂ¡tica desde Judicial.
- **Cronograma**: Tabla de cuotas generada al desembolsar un crÃƒÂ©dito.
- **ORM**: Sequelize o Prisma utilizado para interactuar con PostgreSQL desde Node.js.
- **API_REST**: Interfaz de programaciÃƒÂ³n versionada bajo `/api/v1`.

## Requirements

---

### Requirement 1: Registro y AutenticaciÃƒÂ³n de Usuarios

**User Story:** Como visitante, quiero registrarme e iniciar sesiÃƒÂ³n con mis credenciales, para acceder de forma segura a mis productos financieros en Home Banking.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un visitante envÃƒÂ­a un formulario de registro con DNI, nombre completo, correo electrÃƒÂ³nico, telÃƒÂ©fono y contraseÃƒÂ±a, THE Auth_Service SHALL crear un usuario con rol CLIENTE, hashear la contraseÃƒÂ±a con bcrypt (cost factor Ã¢â€°Â¥ 12) y devolver un cÃƒÂ³digo HTTP 201.
2. IF el correo electrÃƒÂ³nico o DNI ya existen en la base de datos, THEN THE Auth_Service SHALL devolver un error HTTP 409 con un mensaje descriptivo sin revelar quÃƒÂ© campo estÃƒÂ¡ duplicado.
3. WHEN un usuario registrado envÃƒÂ­a credenciales vÃƒÂ¡lidas, THE Auth_Service SHALL emitir un JWT de acceso con expiraciÃƒÂ³n de 15 minutos y un Refresh_Token con expiraciÃƒÂ³n de 7 dÃƒÂ­as, almacenando el Refresh_Token en una cookie HttpOnly.
4. IF las credenciales enviadas son incorrectas, THEN THE Auth_Service SHALL devolver HTTP 401 e incrementar un contador de intentos fallidos; WHEN el contador alcanza 5 intentos consecutivos, THE Auth_Service SHALL bloquear la cuenta durante 15 minutos.
5. WHEN un usuario autenticado solicita renovaciÃƒÂ³n de token enviando un Refresh_Token vÃƒÂ¡lido, THE Auth_Service SHALL emitir un nuevo JWT de acceso y rotar el Refresh_Token.
6. IF el Refresh_Token enviado ha sido revocado o ha expirado, THEN THE Auth_Service SHALL devolver HTTP 401 y eliminar la cookie.
7. WHEN un usuario solicita recuperaciÃƒÂ³n de contraseÃƒÂ±a con su correo registrado, THE Auth_Service SHALL generar un token de un solo uso con expiraciÃƒÂ³n de 30 minutos y enviarlo al correo electrÃƒÂ³nico del usuario.
8. THE Auth_Service SHALL registrar en la tabla `auditoria` cada evento de login, logout, registro, bloqueo de cuenta y cambio de contraseÃƒÂ±a, incluyendo timestamp, IP de origen y user-agent.

---

### Requirement 2: Control de Acceso Basado en Roles (RBAC)

**User Story:** Como administrador del sistema, quiero que cada endpoint valide el rol del usuario autenticado, para que ningÃƒÂºn usuario acceda a recursos fuera de su perfil.

#### Criterios de AceptaciÃƒÂ³n

1. THE RBAC_Middleware SHALL verificar la firma y vigencia del JWT en cada solicitud a endpoints protegidos antes de ejecutar el controlador correspondiente.
2. IF el JWT estÃƒÂ¡ ausente, expirado o con firma invÃƒÂ¡lida, THEN THE RBAC_Middleware SHALL devolver HTTP 401 sin ejecutar ninguna lÃƒÂ³gica de negocio.
3. IF el usuario autenticado no posee el rol requerido por el endpoint, THEN THE RBAC_Middleware SHALL devolver HTTP 403 sin ejecutar ninguna lÃƒÂ³gica de negocio.
4. THE Sistema SHALL soportar los roles CLIENTE, ASESOR, ADMINISTRADOR, JEFE_REGIONAL, RIESGOS, COMITE, GERENCIA y COBRANZA, cada uno con un conjunto de permisos definidos en la tabla `permisos`.
5. THE ADMINISTRADOR SHALL poder asignar y revocar roles a usuarios a travÃƒÂ©s del endpoint `PUT /api/v1/admin/usuarios/:id/roles`.
6. WHEN un usuario cambia de rol, THE Auth_Service SHALL invalidar todos los JWT activos de ese usuario en un plazo mÃƒÂ¡ximo de 60 segundos.

---

### Requirement 3: Dashboard de Home Banking

**User Story:** Como CLIENTE autenticado, quiero ver un resumen de mis productos y movimientos recientes al ingresar a Home Banking, para conocer mi situaciÃƒÂ³n financiera de un vistazo.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un CLIENTE accede al endpoint `GET /api/v1/clientes/dashboard`, THE Account_Service SHALL devolver saldo total consolidado de todas sus cuentas activas, lista de productos activos, ÃƒÂºltimos 10 movimientos y crÃƒÂ©ditos activos con cuota prÃƒÂ³xima.
2. THE Home_Banking SHALL mostrar alertas visuales cuando una cuota de crÃƒÂ©dito venza en los prÃƒÂ³ximos 5 dÃƒÂ­as calendario.
3. WHILE un CLIENTE tiene al menos una cuenta activa, THE Home_Banking SHALL mostrar tarjetas KPI con saldo disponible, saldo total y nÃƒÂºmero de productos.
4. THE Home_Banking SHALL renderizar el dashboard en menos de 3 segundos bajo condiciones normales de red (latencia < 100 ms).
5. IF el CLIENTE no tiene productos activos, THEN THE Home_Banking SHALL mostrar un mensaje de bienvenida con opciones para solicitar productos.

---

### Requirement 4: MÃƒÂ³dulo de Ahorros Ã¢â‚¬â€ Home Banking

**User Story:** Como CLIENTE autenticado, quiero consultar mis cuentas de ahorro, realizar depÃƒÂ³sitos, retiros y transferencias, y descargar mi estado de cuenta, para gestionar mi dinero desde casa.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un CLIENTE solicita `GET /api/v1/cuentas`, THE Account_Service SHALL devolver todas las cuentas activas del cliente con nÃƒÂºmero de cuenta, tipo, saldo disponible, saldo total y moneda.
2. WHEN un CLIENTE envÃƒÂ­a una solicitud de depÃƒÂ³sito con monto mayor a 0 y nÃƒÂºmero de cuenta destino vÃƒÂ¡lido, THE Account_Service SHALL acreditar el monto, registrar el movimiento en la tabla `movimientos` y devolver HTTP 200 con el saldo actualizado.
3. IF el monto de retiro solicitado supera el saldo disponible de la cuenta, THEN THE Account_Service SHALL devolver HTTP 422 con el mensaje "Saldo insuficiente" sin modificar la cuenta.
4. WHEN un CLIENTE solicita una transferencia entre sus propias cuentas con saldo suficiente, THE Account_Service SHALL debitar la cuenta origen, acreditar la cuenta destino y registrar dos movimientos vinculados en una sola transacciÃƒÂ³n atÃƒÂ³mica.
5. WHEN un CLIENTE solicita una transferencia a terceros con nÃƒÂºmero de cuenta destino existente y saldo suficiente, THE Account_Service SHALL ejecutar la transferencia y notificar al CLIENTE origen mediante la tabla `notificaciones`.
6. IF el nÃƒÂºmero de cuenta destino no existe en el sistema, THEN THE Account_Service SHALL devolver HTTP 404 antes de ejecutar ningÃƒÂºn dÃƒÂ©bito.
7. WHEN un CLIENTE solicita `GET /api/v1/cuentas/:id/estado-cuenta?desde=YYYY-MM-DD&hasta=YYYY-MM-DD`, THE Account_Service SHALL devolver los movimientos del perÃƒÂ­odo y generar un PDF descargable con encabezado institucional de PROEMPRESA, tabla de movimientos y saldo final.
8. THE Account_Service SHALL garantizar que las operaciones de dÃƒÂ©bito y crÃƒÂ©dito sean atÃƒÂ³micas; IF una operaciÃƒÂ³n falla a mitad de ejecuciÃƒÂ³n, THEN THE Account_Service SHALL revertir todos los cambios de esa transacciÃƒÂ³n.

---

### Requirement 5: Solicitud y SimulaciÃƒÂ³n de CrÃƒÂ©ditos Ã¢â‚¬â€ Home Banking

**User Story:** Como CLIENTE autenticado, quiero simular y solicitar un crÃƒÂ©dito desde Home Banking, para conocer mis cuotas antes de comprometer mi decisiÃƒÂ³n.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un CLIENTE envÃƒÂ­a parÃƒÂ¡metros de simulaciÃƒÂ³n (monto, plazo en meses, tipo de producto), THE Credit_Service SHALL calcular y devolver la cuota mensual, TEA aplicable, total a pagar e interÃƒÂ©s total usando el mÃƒÂ©todo francÃƒÂ©s (cuota constante).
2. THE Credit_Service SHALL calcular la cuota mensual mediante la fÃƒÂ³rmula: `cuota = monto * (tasa_mensual * (1 + tasa_mensual)^n) / ((1 + tasa_mensual)^n - 1)`, donde `n` es el nÃƒÂºmero de cuotas y `tasa_mensual = TEA_anual / 12`.
3. WHEN un CLIENTE envÃƒÂ­a una solicitud de crÃƒÂ©dito con monto, plazo, propÃƒÂ³sito e informaciÃƒÂ³n financiera (ingresos, empleador, antigÃƒÂ¼edad laboral), THE Credit_Service SHALL crear un registro en `solicitudes_credito` con estado `PENDIENTE` y devolver el ID de la solicitud.
4. THE Credit_Service SHALL verificar los criterios de elegibilidad antes de aceptar la solicitud: edad mÃƒÂ­nima de 18 aÃƒÂ±os, DNI vÃƒÂ¡lido, cliente activo (no bloqueado) y sin solicitudes de crÃƒÂ©dito activas en estado `PENDIENTE`.
5. IF alguno de los criterios de elegibilidad no se cumple, THEN THE Credit_Service SHALL devolver HTTP 422 con el motivo especÃƒÂ­fico del rechazo.
6. WHEN un CLIENTE solicita `GET /api/v1/creditos`, THE Credit_Service SHALL devolver todos sus crÃƒÂ©ditos activos con estado, saldo pendiente, prÃƒÂ³xima cuota y fecha de vencimiento.
7. WHEN un CLIENTE solicita `GET /api/v1/creditos/:id/cronograma`, THE Credit_Service SHALL devolver el cronograma completo de cuotas con nÃƒÂºmero, fecha de vencimiento, capital, interÃƒÂ©s, seguro y cuota total, diferenciando cuotas pagadas, pendientes y vencidas.

---

### Requirement 6: Motor de Scoring Crediticio

**User Story:** Como ASESOR o sistema automÃƒÂ¡tico, quiero que el scoring crediticio evalÃƒÂºe al solicitante usando variables estandarizadas, para obtener una calificaciÃƒÂ³n objetiva y reproducible.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN el Scoring_Engine recibe una solicitud de evaluaciÃƒÂ³n con los datos del solicitante, THE Scoring_Engine SHALL calcular un puntaje numÃƒÂ©rico basado en cuatro variables ponderadas: ingresos mensuales (peso 30 %), antigÃƒÂ¼edad laboral en meses (peso 25 %), historial crediticio interno (peso 30 %) e ÃƒÂ­ndice de endeudamiento actual (peso 15 %).
2. THE Scoring_Engine SHALL clasificar el resultado como `BAJO` cuando el puntaje sea menor a 40, `MEDIO` cuando estÃƒÂ© entre 40 y 69 inclusive, y `ALTO` cuando sea 70 o mayor, sobre una escala de 0 a 100.
3. WHEN el Scoring_Engine produce un resultado `BAJO`, THE Credit_Service SHALL rechazar automÃƒÂ¡ticamente la solicitud, registrar el motivo en `evaluaciones_credito` y notificar al CLIENTE.
4. THE Scoring_Engine SHALL persistir cada evaluaciÃƒÂ³n en la tabla `evaluaciones_credito` con los valores de cada variable, el puntaje total, la clasificaciÃƒÂ³n y el timestamp.
5. FOR ALL solicitudes de crÃƒÂ©dito, THE Scoring_Engine SHALL producir el mismo resultado dado el mismo conjunto de valores de entrada (propiedad determinista).
6. IF alguna variable de entrada estÃƒÂ¡ ausente o fuera del rango vÃƒÂ¡lido, THEN THE Scoring_Engine SHALL devolver HTTP 422 con la lista de variables invÃƒÂ¡lidas sin ejecutar el cÃƒÂ¡lculo.

---

### Requirement 7: CÃƒÂ¡lculo del Ratio De Servicio de Deuda (RDS)

**User Story:** Como RIESGOS o ASESOR, quiero calcular el RDS del solicitante, para determinar si su carga financiera permite asumir la nueva deuda.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN el RDS_Calculator recibe el ingreso mensual neto del solicitante y la lista de cuotas mensuales comprometidas (incluyendo la cuota del crÃƒÂ©dito solicitado), THE RDS_Calculator SHALL calcular el RDS mediante la fÃƒÂ³rmula: `RDS = (suma de cuotas mensuales comprometidas / ingreso mensual neto) * 100`.
2. THE RDS_Calculator SHALL clasificar el RDS como `Verde` cuando sea menor a 30, `Amarillo` cuando estÃƒÂ© entre 30 y 50 inclusive, y `Rojo` cuando supere 50.
3. WHEN el RDS_Calculator produce clasificaciÃƒÂ³n `Rojo`, THE Credit_Service SHALL marcar la solicitud como observada y requerir justificaciÃƒÂ³n del ASESOR antes de continuar el flujo.
4. THE RDS_Calculator SHALL incluir en el cÃƒÂ¡lculo todas las deudas activas registradas en la tabla `creditos` para el solicitante, ademÃƒÂ¡s de la cuota proyectada del crÃƒÂ©dito nuevo.
5. IF el ingreso mensual neto informado es 0 o negativo, THEN THE RDS_Calculator SHALL devolver HTTP 422 con el mensaje "El ingreso mensual debe ser mayor a cero".

---

### Requirement 8: Ruta de AprobaciÃƒÂ³n por Monto

**User Story:** Como gerente operativo, quiero que el sistema enrute automÃƒÂ¡ticamente cada solicitud de crÃƒÂ©dito al nivel de aprobaciÃƒÂ³n correspondiente segÃƒÂºn el monto, para garantizar el control escalonado de riesgos.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN una solicitud de crÃƒÂ©dito supera la evaluaciÃƒÂ³n de elegibilidad y scoring, THE Approval_Router SHALL asignar automÃƒÂ¡ticamente el aprobador segÃƒÂºn estas reglas: monto de S/ 0 a S/ 10 000 Ã¢â€ â€™ ASESOR, monto de S/ 10 001 a S/ 30 000 Ã¢â€ â€™ JEFE_REGIONAL, monto de S/ 30 001 a S/ 80 000 Ã¢â€ â€™ RIESGOS, monto mayor a S/ 80 000 Ã¢â€ â€™ COMITE.
2. WHEN un aprobador con el rol correcto aprueba una solicitud, THE Credit_Service SHALL cambiar el estado a `APROBADA`, registrar el ID del aprobador, timestamp y comentarios en `solicitudes_credito`.
3. WHEN un aprobador rechaza una solicitud, THE Credit_Service SHALL cambiar el estado a `RECHAZADA` con el motivo registrado y notificar al CLIENTE.
4. IF un usuario intenta aprobar o rechazar una solicitud sin el rol de aprobador asignado para ese monto, THEN THE RBAC_Middleware SHALL devolver HTTP 403.
5. THE Approval_Router SHALL notificar al aprobador asignado mediante un registro en la tabla `notificaciones` cuando una solicitud llegue a su nivel de revisiÃƒÂ³n.
6. WHILE una solicitud estÃƒÂ¡ en estado `PENDIENTE` o `EN_REVISION`, THE Home_Banking SHALL mostrar al CLIENTE el estado actual y el nivel de aprobaciÃƒÂ³n en proceso.

---

### Requirement 9: Desembolso de CrÃƒÂ©ditos

**User Story:** Como ASESOR o ADMINISTRADOR, quiero ejecutar el desembolso de un crÃƒÂ©dito aprobado, para que los fondos sean acreditados al cliente y el cronograma quede generado.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un usuario con rol ASESOR, JEFE_REGIONAL, RIESGOS o COMITE ejecuta `POST /api/v1/creditos/:id/desembolso` sobre una solicitud en estado `APROBADA`, THE Credit_Service SHALL acreditar el monto a la cuenta designada del CLIENTE, crear el registro en la tabla `creditos` con estado `ACTIVO` y generar el cronograma completo en `cronogramas` y `cuotas`.
2. THE Credit_Service SHALL generar el cronograma usando el mÃƒÂ©todo francÃƒÂ©s (cuota constante), calculando capital, interÃƒÂ©s, seguro y saldo pendiente para cada cuota.
3. WHEN el desembolso se completa exitosamente, THE Credit_Service SHALL registrar un movimiento de tipo `DESEMBOLSO` en la tabla `movimientos` y notificar al CLIENTE.
4. THE Credit_Service SHALL ejecutar el desembolso en una transacciÃƒÂ³n atÃƒÂ³mica; IF cualquier paso falla, THEN THE Credit_Service SHALL revertir todos los cambios y devolver HTTP 500 con el detalle del error.
5. IF la solicitud ya fue desembolsada previamente, THEN THE Credit_Service SHALL devolver HTTP 409 sin ejecutar ninguna operaciÃƒÂ³n.
6. WHEN el desembolso se ejecuta, THE Home_Banking SHALL reflejar el nuevo crÃƒÂ©dito activo y el cronograma en el perfil del CLIENTE en la siguiente consulta al dashboard.

---

### Requirement 10: Motor de Recuperaciones y GestiÃƒÂ³n de Mora

**User Story:** Como COBRANZA o sistema automÃƒÂ¡tico, quiero que las cuotas vencidas sean clasificadas en bandas de mora y que las transiciones entre bandas ocurran automÃƒÂ¡ticamente, para gestionar la cartera en riesgo de forma eficiente.

#### Criterios de AceptaciÃƒÂ³n

1. THE Recovery_Engine SHALL ejecutar un proceso programado diario que evalÃƒÂºe todas las cuotas con estado `PENDIENTE` cuya `fecha_vencimiento` sea menor o igual a la fecha actual y las clasifique en la banda de mora correspondiente segÃƒÂºn los dÃƒÂ­as de atraso.
2. THE Recovery_Engine SHALL asignar las bandas de mora de acuerdo con los siguientes rangos de dÃƒÂ­as de atraso: 1Ã¢â‚¬â€œ30 dÃƒÂ­as Ã¢â€ â€™ `Preventiva`, 31Ã¢â‚¬â€œ60 dÃƒÂ­as Ã¢â€ â€™ `Temprana`, 61Ã¢â‚¬â€œ120 dÃƒÂ­as Ã¢â€ â€™ `TardÃƒÂ­a`, 121Ã¢â‚¬â€œ179 dÃƒÂ­as Ã¢â€ â€™ `Judicial`, 180 dÃƒÂ­as o mÃƒÂ¡s Ã¢â€ â€™ `Castigo`.
3. WHEN los dÃƒÂ­as de atraso de un crÃƒÂ©dito alcanzan 121 dÃƒÂ­as, THE Recovery_Engine SHALL transicionar automÃƒÂ¡ticamente el estado del crÃƒÂ©dito a `Judicial` en la tabla `recuperaciones` y notificar al ÃƒÂ¡rea COBRANZA.
4. WHEN los dÃƒÂ­as de atraso de un crÃƒÂ©dito alcanzan 180 dÃƒÂ­as, THE Recovery_Engine SHALL transicionar automÃƒÂ¡ticamente el estado del crÃƒÂ©dito a `Castigo` en la tabla `recuperaciones`.
5. THE Recovery_Engine SHALL registrar cada transiciÃƒÂ³n de banda en la tabla `recuperaciones` con fecha, banda anterior, banda nueva y dÃƒÂ­as de atraso.
6. WHEN un usuario con rol COBRANZA accede al mÃƒÂ³dulo de recuperaciones, THE Core_Bancario SHALL mostrar la cartera clasificada por bandas de mora con nombre del cliente, saldo en mora, dÃƒÂ­as de atraso y gestiones previas.
7. WHEN un usuario con rol COBRANZA registra una gestiÃƒÂ³n de cobranza (llamada, visita, acuerdo de pago), THE Core_Bancario SHALL persistir la gestiÃƒÂ³n en `gestiones_cobranza` con tipo, resultado, fecha y usuario responsable.
8. WHEN un cliente paga una o mÃƒÂ¡s cuotas vencidas y los dÃƒÂ­as de atraso caen a 0, THE Recovery_Engine SHALL actualizar la banda del crÃƒÂ©dito a `Normal` y registrar la transiciÃƒÂ³n.

---

### Requirement 11: GestiÃƒÂ³n de Clientes Ã¢â‚¬â€ Core Bancario

**User Story:** Como ASESOR o ADMINISTRADOR, quiero gestionar el ciclo de vida de los clientes en el Core Bancario, para mantener informaciÃƒÂ³n actualizada y controlar el acceso a productos.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un usuario con rol ASESOR o ADMINISTRADOR crea un cliente con DNI, nombres, apellidos, fecha de nacimiento, direcciÃƒÂ³n, telÃƒÂ©fono y correo, THE Core_Bancario SHALL validar que el DNI tenga exactamente 8 dÃƒÂ­gitos numÃƒÂ©ricos y que el correo tenga formato vÃƒÂ¡lido antes de persistir el registro.
2. IF un cliente con el mismo DNI ya existe, THEN THE Core_Bancario SHALL devolver HTTP 409 sin crear un registro duplicado.
3. WHEN un ADMINISTRADOR bloquea un cliente, THE Core_Bancario SHALL marcar al cliente como inactivo en la tabla `clientes` e impedir que ese cliente acceda a Home Banking o solicite nuevos productos.
4. THE Core_Bancario SHALL permitir la bÃƒÂºsqueda de clientes por DNI, nombre o correo electrÃƒÂ³nico a travÃƒÂ©s del endpoint `GET /api/v1/clientes?q={tÃƒÂ©rmino}`, devolviendo resultados paginados de 20 registros por pÃƒÂ¡gina.
5. THE Sistema SHALL cargar datos semilla de 500 clientes con perfiles realistas (nombres peruanos, DNIs vÃƒÂ¡lidos, distintos segmentos de ingreso) mediante scripts SQL de seed.

---

### Requirement 12: GestiÃƒÂ³n de Cuentas Ã¢â‚¬â€ Core Bancario

**User Story:** Como ASESOR, quiero abrir, consultar y administrar cuentas de ahorro de los clientes, para gestionar sus productos de captaciÃƒÂ³n.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un ASESOR abre una cuenta de ahorro para un cliente activo, THE Account_Service SHALL generar un nÃƒÂºmero de cuenta ÃƒÂºnico de 13 dÃƒÂ­gitos, asignarla al cliente con saldo inicial 0 y estado `ACTIVA`.
2. THE Core_Bancario SHALL registrar en la tabla `movimientos` cada depÃƒÂ³sito, retiro o transferencia con monto, tipo de operaciÃƒÂ³n, fecha, hora, canal (Home Banking / Oficina) y usuario responsable.
3. WHEN un ADMINISTRADOR solicita `GET /api/v1/admin/cuentas?estado=ACTIVA`, THE Core_Bancario SHALL devolver la lista paginada de cuentas activas con cliente asociado, saldo y fecha de apertura.
4. THE Sistema SHALL cargar datos semilla de 1 000 cuentas con saldos y movimientos histÃƒÂ³ricos realistas mediante scripts SQL de seed.

---

### Requirement 13: ComitÃƒÂ© de CrÃƒÂ©ditos Ã¢â‚¬â€ Core Bancario

**User Story:** Como miembro del COMITE, quiero revisar y votar las solicitudes de crÃƒÂ©dito de alto monto, para tomar decisiones colegiadas con trazabilidad completa.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN una solicitud de crÃƒÂ©dito superior a S/ 80 000 llega al nivel COMITE, THE Core_Bancario SHALL crear un registro en `comite_credito` con la solicitud, fecha de convocatoria y estado `PENDIENTE_COMITE`.
2. WHEN un miembro del COMITE registra su voto (APROBAR / RECHAZAR / SOLICITAR_INFO) con comentarios, THE Core_Bancario SHALL persistir el voto en `comite_credito` con el ID del votante y timestamp.
3. WHEN todos los miembros del COMITE han votado y la mayorÃƒÂ­a aprueba, THE Credit_Service SHALL cambiar el estado de la solicitud a `APROBADA`.
4. THE Core_Bancario SHALL mostrar a GERENCIA un panel de solicitudes en comitÃƒÂ© con estado de votaciÃƒÂ³n, montos y tiempo en cola.

---

### Requirement 14: Reportes y Dashboard Ejecutivo Ã¢â‚¬â€ Core Bancario

**User Story:** Como GERENCIA, quiero acceder a reportes consolidados de cartera, mora y desembolsos, para tomar decisiones estratÃƒÂ©gicas basadas en datos reales.

#### Criterios de AceptaciÃƒÂ³n

1. WHEN un usuario con rol GERENCIA accede al dashboard ejecutivo, THE Core_Bancario SHALL mostrar indicadores de: cartera total, cartera vigente, cartera en mora, nÃƒÂºmero de clientes activos, desembolsos del mes y tasa de mora.
2. THE Core_Bancario SHALL calcular la tasa de mora como `(cartera en mora / cartera total) * 100` y mostrarla con dos decimales.
3. WHEN un usuario con rol GERENCIA o ADMINISTRADOR solicita `GET /api/v1/reportes/mora`, THE Core_Bancario SHALL devolver la distribuciÃƒÂ³n de cartera por bandas de mora con monto, porcentaje y nÃƒÂºmero de crÃƒÂ©ditos por banda.
4. WHEN un usuario con rol GERENCIA solicita `GET /api/v1/reportes/desembolsos?desde=YYYY-MM-DD&hasta=YYYY-MM-DD`, THE Core_Bancario SHALL devolver el consolidado de desembolsos del perÃƒÂ­odo con total acumulado y detalle por dÃƒÂ­a.
5. THE Core_Bancario SHALL exponer vistas SQL en la base de datos (`vw_cartera_mora`, `vw_desembolsos_periodo`, `vw_clientes_activos`) que sirvan de base para los reportes.

---

### Requirement 15: AuditorÃƒÂ­a y Trazabilidad

**User Story:** Como ADMINISTRADOR, quiero que todas las operaciones sensibles queden registradas en un log de auditorÃƒÂ­a, para detectar anomalÃƒÂ­as y cumplir con las exigencias regulatorias.

#### Criterios de AceptaciÃƒÂ³n

1. THE Audit_Logger SHALL registrar en la tabla `auditoria` cada operaciÃƒÂ³n de las siguientes categorÃƒÂ­as: autenticaciÃƒÂ³n, modificaciÃƒÂ³n de datos de cliente, aprobaciÃƒÂ³n o rechazo de crÃƒÂ©ditos, desembolsos, transferencias y cambios de roles.
2. THE Audit_Logger SHALL incluir en cada registro de auditorÃƒÂ­a: ID de usuario, acciÃƒÂ³n realizada, entidad afectada, ID de la entidad, timestamp UTC, direcciÃƒÂ³n IP y resultado (Ãƒâ€°XITO / FALLO).
3. WHEN un ADMINISTRADOR solicita `GET /api/v1/admin/auditoria?usuario_id={id}&desde={fecha}&hasta={fecha}`, THE Core_Bancario SHALL devolver los registros de auditorÃƒÂ­a paginados del usuario y perÃƒÂ­odo indicados.
4. THE Audit_Logger SHALL operar como middleware de Express.js que se ejecuta despuÃƒÂ©s del controlador, garantizando que el registro de auditorÃƒÂ­a no bloquee la respuesta al cliente.
5. IF el registro de auditorÃƒÂ­a falla, THE Audit_Logger SHALL registrar el error en el log de aplicaciÃƒÂ³n (archivo local o servicio de logging) sin propagar el error al cliente.

---

### Requirement 16: Seguridad de la API

**User Story:** Como arquitecto del sistema, quiero que la API implemente mÃƒÂºltiples capas de seguridad, para proteger los datos financieros de los clientes.

#### Criterios de AceptaciÃƒÂ³n

1. THE Sistema SHALL aplicar rate limiting en todos los endpoints pÃƒÂºblicos, permitiendo un mÃƒÂ¡ximo de 100 solicitudes por IP por ventana de 15 minutos; IF se supera el lÃƒÂ­mite, THEN THE Sistema SHALL devolver HTTP 429.
2. THE Sistema SHALL aplicar cabeceras de seguridad HTTP mediante el middleware `helmet`: `Content-Security-Policy`, `X-Frame-Options`, `X-XSS-Protection`, `Strict-Transport-Security` y `X-Content-Type-Options`.
3. THE Sistema SHALL validar y sanitizar todos los parÃƒÂ¡metros de entrada en los endpoints antes de ejecutar cualquier consulta a la base de datos, usando un validador de esquemas (joi o zod).
4. THE Sistema SHALL usar consultas parametrizadas en todas las interacciones con la base de datos a travÃƒÂ©s del ORM, sin concatenar variables de usuario en cadenas SQL.
5. THE Sistema SHALL habilitar CORS ÃƒÂºnicamente para el origen del frontend de PROEMPRESA definido en la variable de entorno `ALLOWED_ORIGIN`.
6. THE Sistema SHALL almacenar contraseÃƒÂ±as exclusivamente como hashes bcrypt; ningÃƒÂºn endpoint SHALL devolver contraseÃƒÂ±as en texto claro o hasheadas.

---

### Requirement 17: DocumentaciÃƒÂ³n TÃƒÂ©cnica y Scripts SQL

**User Story:** Como evaluador del proyecto, quiero documentaciÃƒÂ³n tÃƒÂ©cnica completa y scripts SQL organizados, para verificar la calidad del sistema y ejecutarlo desde cero.

#### Criterios de AceptaciÃƒÂ³n

1. THE Sistema SHALL incluir los siguientes scripts SQL en la carpeta `/backend-proempresa/database/`: `00_create_database.sql`, `01_create_tables.sql`, `02_constraints_indexes.sql`, `03_stored_procedures.sql`, `04_triggers.sql`, `05_seed_data.sql`, `06_seed_transactions.sql` y `07_views_reports.sql`.
2. THE Sistema SHALL documentar todos los endpoints de la API con Swagger (OpenAPI 3.0) accesible en `GET /api/v1/docs`, incluyendo esquemas de request/response, cÃƒÂ³digos HTTP y ejemplos.
3. THE Sistema SHALL incluir una colecciÃƒÂ³n Postman exportada en `/backend-proempresa/docs/postman_collection.json` con al menos un ejemplo de solicitud y respuesta para cada endpoint principal.
4. THE Sistema SHALL incluir un archivo `README.md` en cada carpeta principal (`/backend-proempresa`, `/frontend-proempresa`) con instrucciones de instalaciÃƒÂ³n, configuraciÃƒÂ³n de variables de entorno y ejecuciÃƒÂ³n.
5. THE Sistema SHALL incluir un archivo `.env.example` en `/backend-proempresa` con todas las variables de entorno necesarias documentadas, sin valores reales.
6. THE Sistema SHALL incluir en `/docs` diagramas UML: diagrama de casos de uso, diagrama de clases del modelo de datos, diagrama de secuencia para el flujo de solicitud-aprobaciÃƒÂ³n-desembolso y diagrama de componentes de la arquitectura.

---

### Requirement 18: Calidad del Frontend

**User Story:** Como CLIENTE o usuario interno, quiero una interfaz moderna, responsiva y accesible, para operar el sistema desde cualquier dispositivo.

#### Criterios de AceptaciÃƒÂ³n

1. THE Home_Banking SHALL implementar un diseÃƒÂ±o responsivo con Material UI que se adapte correctamente a resoluciones de 320 px (mÃƒÂ³vil), 768 px (tablet) y 1280 px (escritorio).
2. THE Home_Banking SHALL incluir una barra de navegaciÃƒÂ³n lateral (sidebar) persistente en escritorio y colapsable en mÃƒÂ³vil con iconos y etiquetas para cada mÃƒÂ³dulo.
3. THE Home_Banking SHALL mostrar tablas paginadas con 10 registros por pÃƒÂ¡gina y controles de paginaciÃƒÂ³n para movimientos, crÃƒÂ©ditos y cronogramas.
4. THE Home_Banking SHALL mostrar grÃƒÂ¡ficos de distribuciÃƒÂ³n de gastos y evoluciÃƒÂ³n de saldo usando una librerÃƒÂ­a de grÃƒÂ¡ficos (Recharts o Chart.js) en el dashboard.
5. THE Home_Banking SHALL implementar formularios con React Hook Form y validaciÃƒÂ³n en tiempo real, mostrando mensajes de error descriptivos junto a cada campo invÃƒÂ¡lido.
6. THE Home_Banking SHALL gestionar el estado global de sesiÃƒÂ³n (usuario, token, rol) mediante Context API o Redux Toolkit, persistiendo el rol del usuario para controlar la visibilidad de menÃƒÂºs y rutas protegidas.
7. THE Home_Banking SHALL mostrar notificaciones toast (ÃƒÂ©xito, error, advertencia) para confirmar el resultado de cada operaciÃƒÂ³n al usuario.
8. THE Sistema SHALL operar en modo claro (light mode) con la paleta de colores institucional de PROEMPRESA (azul corporativo principal).

---

### Requirement 19: Arquitectura y Estructura del Proyecto

**User Story:** Como desarrollador del equipo, quiero que el proyecto siga una arquitectura en capas bien definida, para facilitar el mantenimiento y la escalabilidad del sistema.

#### Criterios de AceptaciÃƒÂ³n

1. THE Sistema SHALL organizar el backend bajo `/backend-proempresa/src/` con las siguientes carpetas: `config/`, `routes/`, `controllers/`, `services/`, `repositories/`, `middlewares/`, `validators/`, `utils/`, `modules/`, con un archivo `app.js` en la raÃƒÂ­z de `src/`.
2. THE Sistema SHALL implementar el patrÃƒÂ³n de capas en el siguiente orden para cada solicitud HTTP: `routes/` Ã¢â€ â€™ `middlewares/` Ã¢â€ â€™ `controllers/` Ã¢â€ â€™ `services/` Ã¢â€ â€™ `repositories/` Ã¢â€ â€™ PostgreSQL.
3. THE Sistema SHALL versionar todos los endpoints bajo el prefijo `/api/v1`.
4. THE Sistema SHALL usar variables de entorno para toda configuraciÃƒÂ³n sensible (credenciales de base de datos, secretos JWT, URL de servicios externos), cargadas mediante `dotenv`.
5. THE Sistema SHALL inicializar la conexiÃƒÂ³n a la base de datos al arrancar `app.js` y registrar en consola si la conexiÃƒÂ³n es exitosa o fallida, sin exponer credenciales en los logs.
6. THE Sistema SHALL manejar errores no controlados con un middleware global de Express.js que devuelva un JSON estructurado con `status`, `message` y `timestamp`, sin exponer stack traces en producciÃƒÂ³n.

---

### Requirement 20: Datos Semilla y Escenarios de Prueba

**User Story:** Como evaluador del proyecto, quiero que la base de datos tenga datos semilla realistas que demuestren todos los flujos del sistema, para verificar el funcionamiento end-to-end sin configuraciÃƒÂ³n manual adicional.

#### Criterios de AceptaciÃƒÂ³n

1. THE Sistema SHALL cargar mediante scripts SQL al menos 500 clientes con datos realistas incluyendo distintos niveles de ingreso, antigÃƒÂ¼edad laboral y situaciÃƒÂ³n crediticia.
2. THE Sistema SHALL cargar al menos 1 000 cuentas de ahorro distribuidas entre los 500 clientes con saldos variados y al menos 5 movimientos histÃƒÂ³ricos por cuenta.
3. THE Sistema SHALL cargar al menos 300 crÃƒÂ©ditos en distintos estados (`ACTIVO`, `CANCELADO`, `EN_MORA`, `JUDICIAL`, `CASTIGO`) de los cuales al menos el 13 % estÃƒÂ© en alguna banda de mora.
4. THE Sistema SHALL incluir al menos un usuario por cada rol del sistema (CLIENTE, ASESOR, ADMINISTRADOR, JEFE_REGIONAL, RIESGOS, COMITE, GERENCIA, COBRANZA) con credenciales de prueba documentadas en el `README.md`.
5. THE Sistema SHALL incluir al menos un escenario de crÃƒÂ©dito completo end-to-end en los datos semilla: solicitud Ã¢â€ â€™ evaluaciÃƒÂ³n Ã¢â€ â€™ aprobaciÃƒÂ³n Ã¢â€ â€™ desembolso Ã¢â€ â€™ cronograma generado Ã¢â€ â€™ cuotas en distintos estados.
