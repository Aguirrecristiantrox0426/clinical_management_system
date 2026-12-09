# Fase 4 · Base de datos

MySQL 8 mantiene **19 tablas del sistema** administradas por Flyway. El modelo conserva las relaciones clínicas y los controles de facturación de la revisión anterior. Añade especialidades, historiales de citas, historias clínicas, sesiones, recuperaciones y configuración.

## Modelo entidad-relación

```mermaid
erDiagram
  roles ||--o{ usuarios : autoriza
  usuarios ||--o| medicos : identifica
  especialidades ||--o{ medicos : clasifica
  medicos ||--o{ disponibilidades : ofrece
  pacientes ||--o{ citas : agenda
  medicos ||--o{ citas : atiende
  usuarios o|--o{ citas : actualiza
  citas ||--o{ historiales_citas : registra
  usuarios o|--o{ historiales_citas : realiza
  medicos o|--o{ historiales_citas : medico_anterior
  medicos ||--o{ historiales_citas : medico_nuevo
  pacientes ||--o| historias_clinicas : tiene
  historias_clinicas ||--o{ atenciones : contiene
  citas ||--o| atenciones : origina
  pacientes ||--o{ facturas : recibe
  facturas ||--o{ detalle_factura : contiene
  facturas ||--o{ pagos : registra
  facturas ||--o{ comprobantes : genera
  pagos o|--o| comprobantes : respalda
  usuarios ||--o{ reportes : exporta
  usuarios ||--o{ notificaciones : recibe
  usuarios ||--o{ sesiones : autentica
  usuarios ||--o{ restablecimientos : recupera
  configuraciones {
    varchar clave PK
    varchar valor
  }
```

`detalle_factura` admite cero filas durante la construcción de un borrador. El paso a EMITIDA exige al menos un detalle. La API crea borrador y detalles en la misma transacción y exige al menos un concepto en la solicitud.

## Modelo relacional

| Tabla | PK | Referencias y unicidad particular |
| --- | --- | --- |
| roles | id_rol | UNIQUE nombre |
| usuarios | id_usuario | id_rol → roles. UNIQUE correo |
| pacientes | id_paciente | UNIQUE documento |
| especialidades | id_especialidad | UNIQUE nombre |
| medicos | id_medico | id_usuario → usuarios, id_especialidad → especialidades. UNIQUE id_usuario, documento y numero_registro |
| disponibilidades | id_disponibilidad | id_medico → medicos. UNIQUE (id_medico, dia_semana, hora_inicio, hora_fin) |
| citas | id_cita | id_paciente → pacientes, id_medico → medicos, actualizado_por → usuarios. UNIQUE (id_cita, id_medico) |
| historiales_citas | id_historial | id_cita → citas, id_usuario → usuarios, id_medico_anterior e id_medico_nuevo → medicos |
| historias_clinicas | id_historia | id_paciente → pacientes. UNIQUE id_paciente |
| atenciones | id_atencion | (id_cita, id_medico) → citas, id_historia → historias_clinicas. UNIQUE id_cita |
| facturas | id_factura | id_paciente → pacientes. UNIQUE numero |
| detalle_factura | id_detalle | id_factura → facturas |
| pagos | id_pago | id_factura → facturas. UNIQUE (id_pago, id_factura) |
| comprobantes | id_comprobante | id_factura → facturas, (id_pago, id_factura) → pagos. UNIQUE id_pago y numero |
| reportes | id_reporte | id_usuario → usuarios |
| notificaciones | id_notificacion | id_usuario → usuarios |
| sesiones | id | id_usuario → usuarios |
| restablecimientos | huella | id_usuario → usuarios |
| configuraciones | clave | Configuración identificada por nombre |

Los nombres `disponibilidades` y `atenciones` se conservan del esquema existente. Las columnas usan `snake_case` en MySQL y la API convierte sus nombres a `camelCase` en JSON. El [diccionario](diccionario.md) enumera tipos exactos, nulabilidad, valores predeterminados y claves.

## Restricciones operativas

- La base conserva citas y movimientos financieros mediante FK, estados de dominio y disparadores. Las citas con el mismo médico no se pueden solapar, aunque tengan horas de inicio distintas. La hora final del intervalo es excluyente.
- Agenda verifica la franja semanal activa y usa un bloqueo del registro médico para serializar reservas. La disponibilidad que cubre citas activas queda protegida al modificarla. El historial de citas es inmutable.
- Una atención identifica la cita, médico e historia del paciente correcto. Cada cita admite una atención y cada paciente una historia.
- Los pagos registrados son positivos. El bloqueo de factura serializa el cálculo de saldo con los abonos y la anulación. El total de factura y subtotal de línea se generan en MySQL. Los comprobantes de pago referencian abonos de la misma factura.
- Los pagos y comprobantes registrados permanecen en el historial. El estado ANULADA conserva la fecha de anulación, el total original y sus relaciones.
- InnoDB proporciona integridad referencial. Los índices de agenda, factura por paciente, historial y expiración de sesiones complementan los índices de las FK.

## Migraciones

| Archivo | Responsabilidad |
| --- | --- |
| [V1](../../infra/database/migrations/V1__base_fase_4.sql) | Esquema validado de la Fase 4 anterior, reglas de facturación y agenda y roles iniciales. |
| [V2](../../infra/database/migrations/V2__catalogo_historia_y_seguridad.sql) | Catálogo de especialidades, historial de agenda, historias, sesiones, recuperaciones y configuración. Migra estados antiguos a PROGRAMADA. |
| [V3](../../infra/database/migrations/V3__integridad_operativa.sql) | Historial y transiciones por disparadores, validación de historia clínica y control de intentos de inicio de sesión. |

La instalación normal parte de un esquema vacío administrado por Flyway. Para una base anterior, respaldar primero y verificar que el esquema corresponda exactamente a V1 antes de marcar la versión 1 con una operación explícita de Flyway. El registro legado REPROGRAMADA se documenta con el horario disponible al migrar. La versión anterior no guardaba la franja previa.

[Resultados de pruebas y verificación de MySQL](../fase-6/pruebas.md). [Archivos de la entrega anterior](referencia/).
