# Fase 4 · Diccionario de datos

Esquema leído de MySQL 8.0.46 con Flyway V1, V2 y V3 aplicadas. NN indica NOT NULL, PK indica clave primaria, FK indica clave foránea, UQ indica unicidad y AI indica autoincremento. Los valores generados se establecen en MySQL.

## roles

Perfiles de acceso del personal.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_rol` | `int` | Sí | — | PK, AI |
| `nombre` | `varchar(50)` | Sí | — | UQ |
| `descripcion` | `varchar(150)` | No | — | — |
| `estado` | `enum('ACTIVO','INACTIVO')` | Sí | `ACTIVO` | — |

## usuarios

Identidad, estado y credenciales del personal.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_usuario` | `int` | Sí | — | PK, AI |
| `id_rol` | `int` | Sí | — | FK → `roles.id_rol` |
| `nombre` | `varchar(120)` | Sí | — | — |
| `correo` | `varchar(120)` | Sí | — | UQ |
| `contrasena_hash` | `varchar(255)` | Sí | — | — |
| `estado` | `enum('ACTIVO','INACTIVO')` | Sí | `ACTIVO` | — |
| `fecha_creacion` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `intentos_login` | `int` | Sí | `0` | — |
| `bloqueo_hasta` | `datetime` | No | — | — |

## pacientes

Identidad y contacto de las personas atendidas.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_paciente` | `int` | Sí | — | PK, AI |
| `documento` | `varchar(30)` | Sí | — | UQ |
| `nombres` | `varchar(80)` | Sí | — | — |
| `apellidos` | `varchar(80)` | Sí | — | — |
| `fecha_nacimiento` | `date` | No | — | — |
| `sexo` | `varchar(20)` | No | — | — |
| `telefono` | `varchar(30)` | No | — | — |
| `correo` | `varchar(120)` | No | — | — |
| `direccion` | `varchar(150)` | No | — | — |
| `estado` | `enum('ACTIVO','INACTIVO')` | Sí | `ACTIVO` | — |

## especialidades

Catálogo clínico de especialidades.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_especialidad` | `int` | Sí | — | PK, AI |
| `nombre` | `varchar(100)` | Sí | — | UQ |
| `descripcion` | `varchar(200)` | No | — | — |
| `estado` | `enum('ACTIVO','INACTIVO')` | Sí | `ACTIVO` | — |

## medicos

Vínculo entre cuenta, especialidad y perfil profesional.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_medico` | `int` | Sí | — | PK, AI |
| `id_usuario` | `int` | Sí | — | FK → `usuarios.id_usuario`, UQ |
| `documento` | `varchar(30)` | Sí | — | UQ |
| `numero_registro` | `varchar(50)` | Sí | — | UQ |
| `estado` | `enum('ACTIVO','INACTIVO')` | Sí | `ACTIVO` | — |
| `id_especialidad` | `int` | Sí | — | FK → `especialidades.id_especialidad` |
| `telefono` | `varchar(30)` | No | — | — |

## disponibilidades

Intervalos semanales disponibles.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_disponibilidad` | `int` | Sí | — | PK, AI |
| `id_medico` | `int` | Sí | — | FK → `medicos.id_medico`, UQ compuesta `uq_disponibilidad_horario` |
| `dia_semana` | `enum('LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO')` | Sí | — | UQ compuesta `uq_disponibilidad_horario` |
| `hora_inicio` | `time` | Sí | — | UQ compuesta `uq_disponibilidad_horario` |
| `hora_fin` | `time` | Sí | — | UQ compuesta `uq_disponibilidad_horario` |
| `estado` | `enum('ACTIVO','INACTIVO')` | Sí | `ACTIVO` | — |

## citas

Agenda con intervalo, paciente, médico y estado.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_cita` | `int` | Sí | — | PK, UQ compuesta `uq_cita_medico`, AI |
| `id_paciente` | `int` | Sí | — | FK → `pacientes.id_paciente` |
| `id_medico` | `int` | Sí | — | FK → `medicos.id_medico`, UQ compuesta `uq_cita_medico` |
| `fecha` | `date` | Sí | — | — |
| `hora` | `time` | Sí | — | — |
| `hora_fin` | `time` | Sí | — | — |
| `estado` | `enum('PROGRAMADA','EN_ATENCION','ATENDIDA','CANCELADA')` | Sí | `PROGRAMADA` | — |
| `motivo_consulta` | `varchar(200)` | No | — | — |
| `observaciones` | `varchar(250)` | No | — | — |
| `fecha_creacion` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `actualizado_por` | `int` | No | — | FK → `usuarios.id_usuario` |

## historiales_citas

Operaciones en la cita y evidencia del horario anterior y el nuevo.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_historial` | `int` | Sí | — | PK, AI |
| `id_cita` | `int` | Sí | — | FK → `citas.id_cita` |
| `id_usuario` | `int` | No | — | FK → `usuarios.id_usuario` |
| `operacion` | `enum('PROGRAMACION','REPROGRAMACION','CANCELACION','INICIO_ATENCION','ATENCION_FINALIZADA')` | Sí | — | — |
| `fecha_cambio` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `estado_anterior` | `varchar(20)` | No | — | — |
| `estado_nuevo` | `varchar(20)` | Sí | — | — |
| `id_medico_anterior` | `int` | No | — | FK → `medicos.id_medico` |
| `id_medico_nuevo` | `int` | Sí | — | FK → `medicos.id_medico` |
| `fecha_anterior` | `date` | No | — | — |
| `fecha_nueva` | `date` | Sí | — | — |
| `hora_anterior` | `time` | No | — | — |
| `hora_nueva` | `time` | Sí | — | — |
| `hora_fin_anterior` | `time` | No | — | — |
| `hora_fin_nueva` | `time` | Sí | — | — |
| `motivo` | `varchar(250)` | No | — | — |

## historias_clinicas

Expediente único de cada paciente.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_historia` | `int` | Sí | — | PK, AI |
| `id_paciente` | `int` | Sí | — | FK → `pacientes.id_paciente`, UQ |
| `fecha_apertura` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |

## atenciones

Nota de una cita registrada por el médico asignado.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_atencion` | `int` | Sí | — | PK, AI |
| `id_cita` | `int` | Sí | — | FK → `citas.id_cita`, UQ |
| `id_medico` | `int` | Sí | — | FK → `citas.id_medico` |
| `fecha_atencion` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `motivo_consulta` | `varchar(200)` | Sí | — | — |
| `observaciones` | `text` | No | — | — |
| `resultado` | `text` | No | — | — |
| `id_historia` | `int` | Sí | — | FK → `historias_clinicas.id_historia` |
| `diagnostico` | `varchar(250)` | No | — | — |
| `tratamiento` | `text` | No | — | — |

## facturas

Importes de cobro y estado documental.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_factura` | `int` | Sí | — | PK, AI |
| `id_paciente` | `int` | Sí | — | FK → `pacientes.id_paciente` |
| `numero` | `varchar(40)` | Sí | — | UQ |
| `fecha` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `subtotal` | `decimal(14,2)` | Sí | `0.00` | — |
| `impuestos` | `decimal(14,2)` | Sí | `0.00` | — |
| `total` | `decimal(15,2)` | Sí | — | Generado y almacenado |
| `estado` | `enum('BORRADOR','EMITIDA','ANULADA')` | Sí | `BORRADOR` | — |
| `fecha_anulacion` | `datetime` | No | — | — |

## detalle_factura

Conceptos y subtotales de una factura.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_detalle` | `int` | Sí | — | PK, AI |
| `id_factura` | `int` | Sí | — | FK → `facturas.id_factura` |
| `concepto` | `varchar(200)` | Sí | — | — |
| `cantidad` | `int` | Sí | — | — |
| `valor_unitario` | `decimal(14,2)` | Sí | — | — |
| `subtotal` | `decimal(14,2)` | Sí | — | Generado y almacenado |

## pagos

Abonos recibidos mediante medios externos.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_pago` | `int` | Sí | — | PK, UQ compuesta `uq_pago_factura`, AI |
| `id_factura` | `int` | Sí | — | FK → `facturas.id_factura`, UQ compuesta `uq_pago_factura` |
| `fecha` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `valor` | `decimal(15,2)` | Sí | — | — |
| `metodo_pago` | `varchar(50)` | Sí | — | — |

## comprobantes

Soportes numerados de una factura o sus pagos.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_comprobante` | `int` | Sí | — | PK, AI |
| `id_factura` | `int` | Sí | — | FK → `facturas.id_factura`, FK → `pagos.id_factura` |
| `id_pago` | `int` | No | — | FK → `pagos.id_pago`, UQ |
| `numero` | `varchar(40)` | Sí | — | UQ |
| `fecha` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `tipo` | `enum('FACTURA','PAGO')` | Sí | — | — |

## notificaciones

Avisos y estado de lectura.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_notificacion` | `int` | Sí | — | PK, AI |
| `id_usuario` | `int` | Sí | — | FK → `usuarios.id_usuario` |
| `tipo` | `varchar(50)` | Sí | — | — |
| `mensaje` | `varchar(255)` | Sí | — | — |
| `fecha_envio` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `estado` | `enum('PENDIENTE','ENVIADA','LEIDA')` | Sí | `PENDIENTE` | — |

## reportes

Historial de exportaciones.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id_reporte` | `int` | Sí | — | PK, AI |
| `id_usuario` | `int` | Sí | — | FK → `usuarios.id_usuario` |
| `tipo` | `varchar(80)` | Sí | — | — |
| `fecha_generacion` | `datetime` | Sí | `CURRENT_TIMESTAMP` | — |
| `formato` | `varchar(20)` | Sí | — | — |
| `estado` | `enum('GENERADO','CANCELADO')` | Sí | `GENERADO` | — |

## sesiones

Identificadores JWT activos hasta su vencimiento o revocación.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `id` | `char(36)` | Sí | — | PK |
| `id_usuario` | `int` | Sí | — | FK → `usuarios.id_usuario` |
| `expira` | `datetime` | Sí | — | — |

## restablecimientos

Huellas SHA-256 de los códigos temporales de recuperación.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `huella` | `char(64)` | Sí | — | PK |
| `id_usuario` | `int` | Sí | — | FK → `usuarios.id_usuario` |
| `expira` | `datetime` | Sí | — | — |

## configuraciones

Configuración identificada por nombre.

| Campo | Tipo MySQL | NN | Predeterminado | Claves y propiedades |
| --- | --- | --- | --- | --- |
| `clave` | `varchar(50)` | Sí | — | PK |
| `valor` | `varchar(250)` | Sí | — | — |
