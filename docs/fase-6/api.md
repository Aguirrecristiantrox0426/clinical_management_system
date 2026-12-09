# API REST

La API recibe y devuelve JSON UTF-8. Las operaciones protegidas requieren `Authorization: Bearer <jwt>`. Abre [Swagger UI](http://localhost:8086/swagger-ui.html) para ver y probar los esquemas o consulta [OpenAPI JSON](http://localhost:8086/v3/api-docs).

**Roles en la tabla.** A es administración, R es recepción, M es médico. Una cuenta médica consulta únicamente citas propias e historias o pacientes autorizados por esas citas.

| Método y ruta, bajo /api | Acceso | Entrada y resultado |
| --- | --- | --- |
| POST /auth/login | Público | Correo y contraseña. Devuelve token y cuenta. |
| GET /auth/yo | A/R/M | Identidad de la sesión. |
| POST /auth/logout | A/R/M | Revoca el token y devuelve 204. |
| POST /auth/recuperar | Público | Correo. Devuelve 202 con respuesta uniforme por usuario. |
| POST /auth/restablecer | Público | Token del correo y nueva contraseña. Devuelve 204. |
| GET /panel | A/R/M | Indicadores y agenda según la cuenta. |
| GET /roles | A | Catálogo de roles. |
| GET, POST /usuarios | A | Lista o crea con nombre, correo, rol, estado y contraseña. |
| GET, PUT /usuarios/{id} | A | Consulta o actualiza cuenta. La contraseña es opcional al editar. |
| GET, POST /pacientes | GET A/R/M, POST A/R | GET acepta `q`. POST recibe documento, nombres, apellidos, contacto y estado. |
| GET, PUT /pacientes/{id} | GET A/R/M, PUT A/R | Consulta o actualiza el registro. |
| GET, POST /medicos | GET A/R, POST A | GET acepta `q`. POST recibe la cuenta, especialidad, documento, registro, teléfono y estado. |
| PUT /medicos/{id} | A | Actualiza el perfil con el mismo identificador de cuenta. |
| GET, POST /especialidades | GET A/R, POST A | Lista o registra una especialidad. |
| PUT /especialidades/{id} | A | Actualiza nombre, descripción y estado. |
| GET, POST /disponibilidades | GET A/R, POST A | GET acepta `medico`. POST recibe médico, día, hora inicial y final y estado. |
| PUT /disponibilidades/{id} | A | Actualiza o inactiva franjas. |
| GET, POST /citas | GET A/R/M, POST A/R | GET filtra por `fecha` y `estado`. POST programa una cita. |
| GET /citas/{id} | A/R/M | Datos y estado de la cita. |
| GET /citas/{id}/historial | A/R/M | Operación, fecha de cambio y horarios. |
| POST /citas/{id}/reprogramar | A/R | Médico y nuevo intervalo más motivo. |
| POST /citas/{id}/cancelar | A/R | Motivo de cancelación. |
| POST /citas/{id}/iniciar-atencion | M | Cambia a EN_ATENCION. |
| POST /citas/{id}/atencion | M | Diagnóstico, tratamiento, observaciones y resultado. Guarda la nota y finaliza la cita. |
| GET, POST /historias-clinicas/{paciente} | M | Consulta o abre una historia para el paciente autorizado. |
| GET, POST /facturas | A/R | Lista o crea un borrador con paciente, número, impuestos y detalles. |
| GET, PUT /facturas/{id} | A/R | Consulta el detalle completo o modifica el borrador. |
| POST /facturas/{id}/emitir | A/R | Emite el borrador y genera comprobante. |
| POST /facturas/{id}/anular | A | Anula la factura emitida. |
| POST /facturas/{id}/pagos | A/R | Valor y método recibido. Devuelve 201, saldo y comprobantes. |
| GET /notificaciones | A/R/M | Bandeja de la cuenta. |
| POST /notificaciones | A | Entrega un mensaje interno al destinatario. |
| POST /notificaciones/{id}/leer | A/R/M | Marca como leído un aviso propio. |
| GET /reportes/resumen | A | Parámetros `desde` y `hasta` en formato YYYY-MM-DD. |
| GET /reportes | A | Historial de exportaciones. |
| POST /reportes/csv | A | Parámetros de período. Registra la exportación y devuelve CSV. |
| GET, PUT /configuracion | A | Consulta o guarda nombre y teléfono de la clínica. |

## Ejemplos

**Crear un paciente**

```http
POST /api/pacientes
Authorization: Bearer <jwt>
Content-Type: application/json

{"documento":"QA-100","nombres":"Ana","apellidos":"Pérez","estado":"ACTIVO"}
```

Respuesta 201, fragmento:

```json
{"idPaciente":1,"documento":"QA-100","nombres":"Ana","apellidos":"Pérez","estado":"ACTIVO"}
```

**Registrar un abono**

```http
POST /api/facturas/1/pagos
Authorization: Bearer <jwt>
Content-Type: application/json

{"valor":35000.00,"metodoPago":"TRANSFERENCIA"}
```

La respuesta 201 incluye `factura`, `detalles`, `pagos` y `comprobantes` con el saldo actualizado. Un abono superior al saldo devuelve 409:

```json
{"mensaje":"El valor del pago supera el saldo pendiente"}
```

En general, 400 indica formato o valores inválidos, 401 requiere autenticación válida, 403 indica permiso insuficiente, 404 indica un registro inexistente o fuera de la agenda y 409 indica un conflicto de integridad o estado. Si el servicio de correo no está configurado, la recuperación puede devolver 503.
