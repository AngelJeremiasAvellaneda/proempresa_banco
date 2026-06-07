# Diagramas UML — Financiera Proempresa Perú

> Los diagramas están escritos en PlantUML. Puedes renderizarlos en:
> - https://www.plantuml.com/plantuml/uml/
> - VS Code con extensión "PlantUML"
> - IntelliJ IDEA con plugin PlantUML

---

## 1. Diagrama de Casos de Uso

```plantuml
@startuml Casos_de_Uso_Proempresa
left to right direction
skinparam actorStyle awesome
skinparam backgroundColor #FAFAFA
skinparam usecase {
  BackgroundColor #EBF5FB
  BorderColor #1B4F72
}

actor CLIENTE as C
actor ASESOR as A
actor JEFE_REGIONAL as JR
actor RIESGOS as R
actor COMITE as CO
actor ADMINISTRADOR as AD
actor GERENCIA as G
actor COBRANZA as COB
actor "Sistema (Cron)" as SYS

rectangle "HOME BANKING" {
  usecase "Registrarse" as UC1
  usecase "Iniciar Sesión" as UC2
  usecase "Ver Dashboard" as UC3
  usecase "Gestionar Cuentas" as UC4
  usecase "Realizar Transferencias" as UC5
  usecase "Descargar Estado de Cuenta PDF" as UC6
  usecase "Simular Crédito" as UC7
  usecase "Solicitar Crédito" as UC8
  usecase "Ver Cronograma" as UC9
  usecase "Gestionar Perfil" as UC10
}

rectangle "CORE BANCARIO" {
  usecase "Gestionar Clientes" as UC11
  usecase "Gestionar Cuentas (Core)" as UC12
  usecase "Evaluar Solicitudes" as UC13
  usecase "Aprobar/Rechazar Créditos" as UC14
  usecase "Desembolsar Créditos" as UC15
  usecase "Gestionar Cobranza" as UC16
  usecase "Ver Reportes" as UC17
  usecase "Administrar Usuarios" as UC18
  usecase "Consultar Auditoría" as UC19
  usecase "Procesar Mora Diaria" as UC20
}

C --> UC1
C --> UC2
C --> UC3
C --> UC4
C --> UC5
C --> UC6
C --> UC7
C --> UC8
C --> UC9
C --> UC10

A --> UC2
A --> UC11
A --> UC12
A --> UC13
A --> UC14
A --> UC15

JR --> UC2
JR --> UC13
JR --> UC14
JR --> UC15
JR --> UC17

R --> UC2
R --> UC13
R --> UC14
R --> UC15
R --> UC17

CO --> UC2
CO --> UC14
CO --> UC15
CO --> UC17

AD --> UC2
AD --> UC11
AD --> UC12
AD --> UC13
AD --> UC14
AD --> UC15
AD --> UC16
AD --> UC17
AD --> UC18
AD --> UC19

G --> UC2
G --> UC17

COB --> UC2
COB --> UC16

SYS --> UC20
@enduml
```

---

## 2. Diagrama de Clases (Modelo de Datos)

```plantuml
@startuml Clases_Proempresa
skinparam classBackgroundColor #EBF5FB
skinparam classBorderColor #1B4F72

class usuarios {
  + id: UUID
  + email: String
  + password_hash: String
  + nombre_completo: String
  + dni: String
  + telefono: String
  + activo: Boolean
  + bloqueado: Boolean
  + intentos_fallidos: Int
  + cliente_id: UUID?
}

class roles {
  + id: Int
  + nombre: String
  + descripcion: String
  + activo: Boolean
}

class permisos {
  + id: Int
  + codigo: String
  + descripcion: String
  + modulo: String
}

class clientes {
  + id: UUID
  + dni: String
  + nombres: String
  + apellidos: String
  + fecha_nacimiento: Date
  + email: String
  + ingreso_mensual: Decimal
  + segmento: String
  + activo: Boolean
  + bloqueado: Boolean
}

class cuentas {
  + id: UUID
  + numero_cuenta: String
  + tipo: String
  + moneda: String
  + saldo: Decimal
  + saldo_disponible: Decimal
  + estado: String
  + fecha_apertura: Date
}

class productos {
  + id: Int
  + nombre: String
  + tipo: String
  + tasa_interes_tea: Decimal
  + tasa_seguro: Decimal
}

class movimientos {
  + id: UUID
  + tipo: String
  + monto: Decimal
  + saldo_anterior: Decimal
  + saldo_posterior: Decimal
  + canal: String
  + created_at: DateTime
}

class solicitudes_credito {
  + id: UUID
  + monto_solicitado: Decimal
  + plazo_meses: Int
  + estado: String
  + ruta_aprobacion: String
  + ingreso_mensual: Decimal
}

class evaluaciones_credito {
  + id: UUID
  + puntaje_total: Decimal
  + clasificacion: String
  + rds_porcentaje: Decimal
  + rds_clasificacion: String
  + resultado: String
}

class creditos {
  + id: UUID
  + monto: Decimal
  + plazo_meses: Int
  + tea: Decimal
  + cuota_mensual: Decimal
  + saldo_capital: Decimal
  + estado: String
  + banda_mora: String
  + dias_mora: Int
}

class cronogramas {
  + id: UUID
}

class cuotas {
  + id: UUID
  + numero_cuota: Int
  + fecha_vencimiento: Date
  + capital: Decimal
  + interes: Decimal
  + cuota_total: Decimal
  + estado: String
}

class recuperaciones {
  + id: UUID
  + banda_anterior: String
  + banda_nueva: String
  + dias_mora: Int
  + saldo_mora: Decimal
}

class gestiones_cobranza {
  + id: UUID
  + tipo_gestion: String
  + resultado: String
  + monto_compromiso: Decimal?
}

class auditoria {
  + id: UUID
  + accion: String
  + entidad: String
  + resultado: String
  + ip: String
  + created_at: DateTime
}

class notificaciones {
  + id: UUID
  + tipo: String
  + titulo: String
  + mensaje: String
  + leida: Boolean
}

' Relaciones
usuarios "1" -- "0..1" clientes : tiene
usuarios "n" -- "n" roles : tiene via usuarios_roles
roles "n" -- "n" permisos : tiene via roles_permisos
clientes "1" -- "n" cuentas : posee
clientes "1" -- "n" solicitudes_credito : crea
clientes "1" -- "n" creditos : tiene
cuentas "n" -- "1" productos : es de tipo
movimientos "n" -- "1" cuentas : pertenece a
solicitudes_credito "1" -- "0..n" evaluaciones_credito : genera
solicitudes_credito "1" -- "0..1" creditos : desembola en
creditos "1" -- "n" cronogramas : tiene
cronogramas "1" -- "n" cuotas : contiene
creditos "1" -- "n" recuperaciones : registra
creditos "1" -- "n" gestiones_cobranza : recibe
usuarios "1" -- "n" auditoria : genera
usuarios "1" -- "n" notificaciones : recibe
@enduml
```

---

## 3. Diagrama de Secuencia — Flujo Solicitud → Desembolso

```plantuml
@startuml Secuencia_Credito
skinparam backgroundColor #FAFAFA
skinparam sequence {
  ArrowColor #1B4F72
  ActorBorderColor #1B4F72
  LifeLineBorderColor #2E86C1
  ParticipantBackgroundColor #EBF5FB
}

actor "CLIENTE" as C
participant "Home Banking\n(React)" as HB
participant "API /creditos" as API
participant "CreditoService" as CS
participant "ScoringEngine" as SE
participant "RDSCalculator" as RDS
participant "ApprovalRouter" as AR
participant "NotificacionService" as NS
participant "BD PostgreSQL" as BD
actor "ASESOR/STAFF" as ST

== 1. Solicitud ==
C -> HB: Completa formulario de crédito
HB -> API: POST /creditos/solicitar
API -> CS: crearSolicitud(data)
CS -> BD: Verificar elegibilidad (edad, DNI, estado)
BD --> CS: OK
CS -> SE: calculateCreditScore(variables)
SE --> CS: { score: 72, clasificacion: "ALTO" }
CS -> RDS: calculateRDS(ingreso, obligaciones)
RDS --> CS: { rds: 28, clasificacion: "Verde" }
CS -> AR: getApprovalRoute(monto)
AR --> CS: "ASESOR" (monto ≤ 10,000)
CS -> BD: INSERT solicitudes_credito (PENDIENTE)
CS -> BD: INSERT evaluaciones_credito
CS -> NS: Notificar al cliente "solicitud recibida"
CS --> API: { solicitud_id, scoring, rds }
API --> HB: HTTP 201 { solicitud_id }
HB --> C: "Solicitud enviada. Ruta: ASESOR"

== 2. Evaluación y Aprobación ==
ST -> API: GET /creditos/solicitudes/pendientes
API --> ST: Lista de solicitudes pendientes
ST -> API: PUT /creditos/solicitudes/:id/aprobar
API -> CS: aprobar(solicitudId, aprobadorId, roles)
CS -> BD: Verificar rol ASESOR para este monto
BD --> CS: OK
CS -> BD: UPDATE solicitudes_credito (APROBADA)
CS -> NS: Notificar al cliente "crédito aprobado"
NS -> BD: INSERT notificaciones

== 3. Desembolso ==
ST -> API: POST /creditos/solicitudes/:id/desembolsar
API -> CS: desembolsar(solicitudId, cuentaId)

group Transacción Atómica
  CS -> BD: INSERT creditos (ACTIVO)
  CS -> BD: INSERT cronogramas
  CS -> BD: INSERT cuotas (método francés, n cuotas)
  CS -> BD: UPDATE cuentas SET saldo += monto
  CS -> BD: INSERT movimientos (DESEMBOLSO)
  CS -> BD: UPDATE solicitudes_credito (DESEMBOLSADA)
end

CS -> NS: Notificar al cliente "crédito desembolsado"
CS --> API: credito creado
API --> ST: HTTP 201 { credito }

== 4. Visible en Home Banking ==
C -> HB: Accede al dashboard
HB -> API: GET /dashboard/cliente
API -> BD: SELECT cuentas, creditos, movimientos
BD --> API: Datos actualizados
API --> HB: saldo actualizado + nuevo crédito activo
HB --> C: Dashboard con crédito visible
@enduml
```

---

## 4. Diagrama de Secuencia — Proceso de Mora Automático

```plantuml
@startuml Secuencia_Mora
skinparam backgroundColor #FAFAFA

actor "node-cron\n(1 AM diario)" as CRON
participant "RecuperacionService" as RS
participant "BD PostgreSQL" as BD
participant "NotificacionService" as NS

CRON -> RS: procesarMoraDiaria()
RS -> BD: SELECT cuotas WHERE estado IN ('PENDIENTE','VENCIDA') AND fecha_vencimiento <= hoy
BD --> RS: Lista de cuotas vencidas

loop Para cada cuota vencida
  RS -> RS: calcular dias_mora = hoy - fecha_vencimiento
  RS -> RS: getDelinquencyBand(dias_mora)
  
  alt banda cambió
    RS -> BD: UPDATE creditos SET banda_mora, dias_mora, estado
    RS -> BD: INSERT recuperaciones (transición)
    
    alt banda = Judicial (>= 121 días)
      RS -> NS: Notificar área COBRANZA
      NS -> BD: INSERT notificaciones para usuarios COBRANZA
    end
    
    alt banda = Castigo (>= 180 días)
      RS -> BD: UPDATE creditos SET estado = 'CASTIGADO'
    end
  else banda no cambió
    RS -> BD: UPDATE creditos SET dias_mora = dias_mora
  end
end

RS -> CRON: { procesadas: N, total: M }
@enduml
```

---

## 5. Diagrama de Arquitectura General

```plantuml
@startuml Arquitectura_Proempresa
skinparam backgroundColor #FAFAFA
skinparam component {
  BackgroundColor #EBF5FB
  BorderColor #1B4F72
}

package "FRONTEND (React 19 + Vite)" {
  [Home Banking\nSPA - CLIENTE] as HB
  [Core Bancario\nSPA - STAFF] as CORE
  [Redux Store\n(auth slice)] as REDUX
  [Axios\n(JWT interceptor)] as AX
  
  HB --> AX
  CORE --> AX
  HB --> REDUX
  CORE --> REDUX
}

package "BACKEND (Node.js + Express)" {
  [Routes] as RT
  [Middlewares\n(auth, RBAC, rate limit)] as MW
  [Controllers] as CTR
  [Services\n(business logic)] as SVC
  [Repositories\n(data access)] as REPO
  [Prisma ORM] as PRM
  [Cron Scheduler\n(mora diaria)] as CRON
  
  RT --> MW
  MW --> CTR
  CTR --> SVC
  SVC --> REPO
  REPO --> PRM
  CRON --> SVC
}

database "PostgreSQL\n(Supabase)\nbd_core_financiero" as DB {
  [usuarios, roles, permisos]
  [clientes, cuentas, movimientos]
  [creditos, cronogramas, cuotas]
  [recuperaciones, auditoria]
}

AX --> RT : HTTP /api/v1\n(Bearer JWT)
PRM --> DB : SQL queries

note right of MW
  authenticate() → verifica JWT
  authorize() → verifica rol
  auditLogger() → registra operación
  rateLimiter() → 100 req/15min
end note

note left of CRON
  Ejecuta diario a 1:00 AM
  Procesa cuotas vencidas
  Asigna bandas de mora
  Auto-transición Judicial/Castigo
end note
@enduml
```

---

## 6. Diagrama ER (Entidad-Relación) Simplificado

```plantuml
@startuml ER_Proempresa
skinparam backgroundColor #FAFAFA

entity "usuarios" as U {
  * id : UUID <<PK>>
  --
  email : VARCHAR(255) <<UK>>
  password_hash : VARCHAR
  nombre_completo : VARCHAR
  dni : VARCHAR(8) <<UK>>
  activo : BOOLEAN
  bloqueado : BOOLEAN
  cliente_id : UUID <<FK>>
}

entity "clientes" as CL {
  * id : UUID <<PK>>
  --
  dni : VARCHAR(8) <<UK>>
  nombres : VARCHAR
  apellidos : VARCHAR
  fecha_nacimiento : DATE
  email : VARCHAR <<UK>>
  ingreso_mensual : DECIMAL
  segmento : VARCHAR
  activo : BOOLEAN
}

entity "cuentas" as CU {
  * id : UUID <<PK>>
  --
  numero_cuenta : VARCHAR(13) <<UK>>
  cliente_id : UUID <<FK>>
  producto_id : INT <<FK>>
  saldo : DECIMAL
  saldo_disponible : DECIMAL
  estado : VARCHAR
}

entity "movimientos" as MV {
  * id : UUID <<PK>>
  --
  cuenta_id : UUID <<FK>>
  tipo : VARCHAR
  monto : DECIMAL
  saldo_anterior : DECIMAL
  saldo_posterior : DECIMAL
  canal : VARCHAR
}

entity "solicitudes_credito" as SC {
  * id : UUID <<PK>>
  --
  cliente_id : UUID <<FK>>
  producto_id : INT <<FK>>
  monto_solicitado : DECIMAL
  plazo_meses : INT
  estado : VARCHAR
  ruta_aprobacion : VARCHAR
}

entity "creditos" as CR {
  * id : UUID <<PK>>
  --
  solicitud_id : UUID <<FK>>
  cliente_id : UUID <<FK>>
  producto_id : INT <<FK>>
  monto : DECIMAL
  tea : DECIMAL
  cuota_mensual : DECIMAL
  saldo_capital : DECIMAL
  estado : VARCHAR
  banda_mora : VARCHAR
  dias_mora : INT
}

entity "cuotas" as QT {
  * id : UUID <<PK>>
  --
  cronograma_id : UUID <<FK>>
  numero_cuota : INT
  fecha_vencimiento : DATE
  capital : DECIMAL
  interes : DECIMAL
  cuota_total : DECIMAL
  estado : VARCHAR
}

entity "recuperaciones" as RC {
  * id : UUID <<PK>>
  --
  credito_id : UUID <<FK>>
  banda_anterior : VARCHAR
  banda_nueva : VARCHAR
  dias_mora : INT
  saldo_mora : DECIMAL
}

entity "auditoria" as AU {
  * id : UUID <<PK>>
  --
  usuario_id : UUID <<FK>>
  accion : VARCHAR
  entidad : VARCHAR
  resultado : VARCHAR
  ip : VARCHAR
  created_at : TIMESTAMPTZ
}

CL ||--o{ CU : tiene
CL ||--o{ SC : solicita
CL ||--o{ CR : tiene
CU ||--o{ MV : registra
SC ||--o{ CR : resulta en
CR ||--|| "cronogramas" : tiene
"cronogramas" ||--|{ QT : contiene
CR ||--o{ RC : registra
CR ||--o{ "gestiones_cobranza" : recibe
U ||--o| CL : es
U ||--o{ AU : genera
@enduml
```
