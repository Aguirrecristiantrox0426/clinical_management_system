# Estados de la cita

```mermaid
stateDiagram-v2
  [*] --> PROGRAMADA: Programar con franja válida
  PROGRAMADA --> PROGRAMADA: Reprogramar y registrar historial
  PROGRAMADA --> EN_ATENCION: Iniciar atención
  EN_ATENCION --> ATENDIDA: Guardar atención
  PROGRAMADA --> CANCELADA: Confirmar cancelación
```

ATENDIDA y CANCELADA se conservan para consulta. El historial distingue programación, reprogramación, cancelación, inicio y finalización.
