# Secuencias de los procesos principales

## Inicio de sesión

```mermaid
sequenceDiagram
  actor U as Personal
  participant W as React
  participant A as API
  participant D as MySQL
  U->>W: Ingresa correo y contraseña
  W->>A: POST auth/login
  A->>D: Busca cuenta y verifica el rol activo
  alt Credenciales válidas
    A->>D: Guarda la sesión
    A-->>W: JWT y rol
    W->>A: GET panel con JWT
    A-->>W: Panel autorizado
  else Credenciales inválidas
    A-->>W: 401
  end
```

## Registro y consulta de pacientes y médicos

```mermaid
sequenceDiagram
  actor R as Recepción o administración
  participant W as React
  participant A as API
  participant D as MySQL
  R->>W: Abre el catálogo
  W->>A: GET pacientes o médicos
  A->>D: Busca por criterio
  A-->>W: Lista autorizada
  R->>W: Completa el formulario
  W->>A: POST pacientes o médicos
  A->>A: Valida rol y campos
  A->>D: Valida documento, rol médico y especialidad cuando aplica
  A-->>W: 201 o error de validación
```

## Programación, reprogramación y cancelación

```mermaid
sequenceDiagram
  actor R as Recepción
  participant W as React
  participant A as API
  participant D as MySQL
  alt Programar cita
    R->>W: Selecciona paciente, médico y franja
    W->>A: POST citas
    A->>D: Verifica disponibilidad y traslape, guarda PROGRAMADA
  else Reprogramar cita
    R->>W: Cambia horario o médico y registra motivo
    W->>A: POST citas/id/reprogramar
    A->>D: Verifica disponibilidad, guarda cambios e historial
  else Cancelar cita
    R->>W: Confirma el motivo de cancelación
    W->>A: POST citas/id/cancelar
    A->>D: Guarda CANCELADA y conserva el historial
  end
  A->>D: Guarda notificación para el médico
  A-->>W: Resultado de la operación
```

## Atención e historia clínica

```mermaid
sequenceDiagram
  actor M as Médico
  participant W as React
  participant A as API
  participant D as MySQL
  M->>W: Abre la cita asignada e inicia atención
  W->>A: POST citas/id/iniciar-atencion
  A->>D: Valida médico asignado y guarda EN_ATENCION
  M->>W: Registra diagnóstico e indicaciones
  W->>A: POST citas/id/atencion
  A->>D: Guarda nota e historia y marca ATENDIDA
  M->>W: Consulta antecedentes
  W->>A: GET historias-clinicas/paciente
  A->>D: Verifica acceso y obtiene atenciones
  A-->>W: Historia del paciente
```

## Factura y registro de pago

```mermaid
sequenceDiagram
  actor R as Recepción
  participant W as React
  participant A as API
  participant D as MySQL
  R->>W: Registra paciente, conceptos e impuestos
  W->>A: POST facturas
  A->>D: Guarda borrador y detalles
  W->>A: POST facturas/id/emitir
  A->>D: Calcula importes, emite y guarda comprobante
  R->>W: Registra monto y método del abono
  W->>A: POST facturas/id/pagos
  A->>D: Bloquea la factura y comprueba estado y saldo
  alt Factura vigente y saldo suficiente
    A->>D: Guarda abono y comprobante
    A-->>W: Detalle actualizado
  else Operación inválida
    A-->>W: 409
  end
```
