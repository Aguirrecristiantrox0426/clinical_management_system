# Fase 2 · Requisitos y aceptación

| Código | Nombre | Descripción | Actor | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| RF-01 / HU-01 | Registrar pacientes | Guardar identidad y contacto. | Recepción, administración | Alta | Devuelve el registro creado. Un documento repetido devuelve 409. |
| RF-02 / HU-02 | Consultar pacientes | Buscar por nombre o documento. | Personal | Alta | Médico recibe solo pacientes asignados. Recepción y administración pueden buscar el registro general. |
| RF-03 / HU-03 | Actualizar pacientes | Editar identidad, contacto o estado. | Recepción, administración | Alta | La siguiente consulta devuelve los cambios. |
| RF-04 / HU-04 | Registrar médicos | Vincular cuenta médica, documento, registro profesional y especialidad. | Administración | Alta | Las referencias son válidas y el documento no se repite. |
| RF-05 / HU-05 | Consultar médicos | Buscar perfiles por nombre, documento o especialidad. | Recepción, administración | Alta | Se muestra la especialidad principal. |
| RF-06 / HU-06 | Actualizar médicos | Editar perfil, especialidad, teléfono y estado. | Administración | Media | Una actualización conserva el vínculo con la cuenta del historial. |
| RF-07 / HU-07 | Disponibilidad | Crear, consultar o inactivar franjas semanales. | Administración, recepción consulta | Alta | Rechaza horas inválidas, duplicados y cambios que dejen citas futuras sin franja. |
| RF-08 / HU-08 | Programar | Asociar paciente, médico e intervalo de atención. | Recepción, administración | Alta | Registra PROGRAMADA dentro de una franja activa y sin traslapes. |
| RF-09 / HU-09 | Consultar agenda e historial | Filtrar por fecha y estado y ver cambios. | Personal | Alta | Médico recibe exclusivamente sus citas. Los cambios muestran horario anterior, nuevo y operación. |
| RF-10 / HU-10 | Reprogramar | Cambiar hora, fecha o médico y registrar el motivo. | Recepción, administración | Alta | La cita sigue PROGRAMADA y el horario anterior queda en el historial. |
| RF-11 / HU-11 | Cancelar | Confirmar la cancelación y guardar el motivo. | Recepción, administración | Alta | La cita queda CANCELADA y su horario vuelve a estar disponible. |
| RF-12 / HU-12 | Información autorizada | Consultar datos del paciente relacionado. | Médico | Alta | Un paciente sin cita válida asignada devuelve 403. |
| RF-13 / HU-13 | Registrar atención | Iniciar y finalizar una cita con diagnóstico e indicaciones. | Médico asignado | Alta | La atención queda en la historia y la cita cambia a ATENDIDA. |
| RF-14 / HU-14 | Historia clínica | Abrir una historia única y consultar atenciones previas. | Médico autorizado | Alta | Las atenciones quedan asociadas al paciente correcto. |
| RF-15 / HU-15 | Administrar usuarios | Crear, listar, modificar e inactivar cuentas. | Administración | Alta | Correo único y último administrador activo protegido. |
| RF-16 / HU-16 | Autorizar por rol | Validar permisos en la API y mostrar los módulos aplicables. | Administración, personal | Alta | Un JWT válido con un rol incorrecto obtiene 403. |
| RF-17 / HU-17 | Iniciar y cerrar sesión | Verificar credenciales, emitir JWT y revocar el acceso al salir. | Personal | Alta | JWT vencido o revocado devuelve 401. |
| RF-18 / HU-18 | Recuperación | Solicitar enlace al correo y cambiar la contraseña. | Personal | Media | El enlace es temporal y de un solo uso. Cambiar la contraseña revoca las sesiones previas. |
| RF-19 / HU-19 | Notificaciones | Avisos internos de agenda y envíos administrativos. | Personal | Media | Cada cuenta consulta y marca leídos sus propios avisos. |
| RF-20 / HU-20 | Reportes | Consultar por fechas y generar CSV. | Administración | Media | El rango se valida y la exportación queda registrada. |
| RF-21 / HU-21 | Crear factura | Crear o editar un borrador con sus conceptos. | Recepción, administración | Alta | Persiste número único, paciente y al menos un concepto desde la API. |
| RF-22 / HU-22 | Consultar factura | Mostrar detalle, estado, abonos, saldo y comprobantes. | Recepción, administración | Alta | La consulta coincide con las filas de MySQL. |
| RF-23 / HU-23 | Emitir factura | Fijar subtotal e impuestos y generar comprobante. | Recepción, administración | Alta | El sistema exige detalles y calcula el total desde los conceptos. |
| RF-24 / HU-24 | Registrar pagos | Registrar medios externos y abonos parciales o completos. | Recepción, administración | Alta | Un pago que excede el saldo devuelve 409. |
| RF-25 / HU-25 | Anular factura | Cambiar estado y preservar movimientos. | Administración | Alta | El historial permanece consultable y se rechazan nuevos abonos. |
| RF-26 / HU-26 | Consultar comprobantes | Ver e imprimir soporte de factura o de pago. | Recepción, administración | Media | Cada pago tiene un comprobante numerado de su factura. |
| RF-27 | Especialidades | Administrar un catálogo independiente. | Administración | Alta | Cada perfil médico tiene una FK obligatoria a una especialidad. |
| RF-28 | Paneles por rol | Mostrar métricas y agenda según el rol. | Personal | Media | El médico ve solo sus citas e indicadores. |
| RF-29 | Configuración | Cambiar el nombre y el teléfono registrados de la clínica. | Administración | Media | La API conserva los cambios tras reiniciar. |

## Requisitos no funcionales

| Código | Nombre | Descripción y criterio de aceptación | Actor | Prioridad |
| --- | --- | --- | --- | --- |
| RNF-01 | Seguridad | BCrypt, JWT firmado y expiración. Verificar 401, 403 y revocación al cerrar o restablecer contraseña. Las credenciales del entorno se guardan localmente. | Ingeniería | Alta |
| RNF-02 | Rendimiento | Índices en relaciones y filtros de agenda y facturas. Las operaciones del flujo de validación deben responder dentro de su límite de 20 s por solicitud local. | Ingeniería | Media |
| RNF-03 | Disponibilidad | La API reporta salud y la web espera su inicio. Compose debe iniciar sin carreras de arranque verificables. | Operación | Alta |
| RNF-04 | Usabilidad | Formularios con etiquetas, mensajes de validación, navegación por rol y uso desde teléfono. | Personal | Alta |
| RNF-05 | Mantenibilidad | Separar componentes, capas, migraciones versionadas y contratos REST. Builds y pruebas deben ejecutarse con instrucciones reproducibles. | Ingeniería | Media |
| RNF-06 | Escalabilidad | Monolito modular con API sin sesión HTTP en memoria. El volumen y MySQL se administran como servicio separado. | Ingeniería | Media |
| RNF-07 | Integridad | FK, claves únicas, validaciones y transacciones. Rechazar traslapes, abonos en exceso y cambios históricos destructivos. | Ingeniería | Alta |
| RNF-08 | Compatibilidad | Interfaz adaptable para Chromium, Firefox y Safari actuales. Registrar el motor cubierto en cada ejecución de pruebas. | Personal | Media |
| RNF-09 | Persistencia | MySQL 8 y volumen Docker. Verificar que el reinicio conserve pacientes, facturas y pagos. | Operación | Alta |
| RNF-10 | Instalación | Preparar, iniciar, validar, migrar y detener con scripts documentados y configuración externa. | Operación | Alta |

## Reglas de negocio

- **Agenda.** PROGRAMADA, EN_ATENCION, ATENDIDA y CANCELADA son los únicos estados. Reprogramar una cita PROGRAMADA cambia su horario o médico y genera un registro con ambos intervalos. La cancelación conserva el registro. Para finalizar, el médico asignado debe iniciar atención y guardar su nota.
- **Acceso clínico.** El médico consulta historias de pacientes con una cita propia no cancelada. Una cita atendida sigue dando acceso al historial de ese paciente. Los roles administrativos gestionan la identidad y la agenda de pacientes.
- **Especialidades.** El médico mantiene una especialidad principal. Una especialidad referenciada por un médico activo se puede inactivar después de reasignarlo.
- **Facturación.** Una factura emitida contiene uno o varios conceptos. Admite abonos positivos hasta el saldo. La anulación conserva documentos y rechaza nuevos pagos. Recepción registra pagos ya recibidos mediante medios externos.
- **Identificación.** Documentos de paciente y médico se validan de forma única dentro de su respectivo catálogo. Las cuentas y perfiles se inactivan para conservar referencias.

Documento anterior de referencia en [los archivos de la Fase 2](referencia/).
