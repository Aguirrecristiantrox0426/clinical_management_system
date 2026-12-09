# Actividades

```mermaid
flowchart TD
  A([Solicitar operación]) --> B{Rol autorizado}
  B -- No --> X([Mostrar 403])
  B -- Sí --> C{Operación}
  C -- Agenda --> D{Paciente y médico activos}
  D -- No --> X2([Informar conflicto])
  D -- Sí --> E{Franja válida y sin traslape}
  E -- No --> X2
  E -- Sí --> F[Guardar cita e historial]
  C -- Atención --> G{Cita asignada en atención}
  G -- No --> X2
  G -- Sí --> H[Guardar atención, historia y estado ATENDIDA]
  C -- Pago --> I{Factura emitida y saldo suficiente}
  I -- No --> X2
  I -- Sí --> J[Guardar abono y comprobante]
  F & H & J --> Z([Mostrar confirmación])
```

La cancelación parte de una cita PROGRAMADA, registra el motivo y libera el horario. La anulación parte de una factura EMITIDA y conserva sus pagos.
