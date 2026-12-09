# Clases del dominio

```mermaid
classDiagram
  class Rol {
    nombre
    estado
  }
  class Usuario {
    correo
    estado
  }
  class Paciente {
    documento
    nombres
    apellidos
  }
  class Especialidad {
    nombre
    estado
  }
  class Medico {
    documento
    numeroRegistro
  }
  class Disponibilidad {
    diaSemana
    horaInicio
    horaFin
  }
  class Cita {
    fecha
    hora
    horaFin
    estado
  }
  class Cambio {
    operacion
    fechaCambio
    estadoAnterior
    estadoNuevo
  }
  class Historia {
    fechaApertura
  }
  class Atencion {
    diagnostico
    tratamiento
  }
  class Factura {
    numero
    total
    estado
  }
  class Detalle {
    concepto
    cantidad
    valorUnitario
  }
  class Pago {
    valor
    metodoPago
  }
  class Comprobante {
    numero
    tipo
  }
  class Reporte {
    tipo
    fechaGeneracion
  }
  class Notificacion {
    tipo
    mensaje
    estado
  }
  class Sesion
  class Restablecimiento
  class Configuracion
  Rol "1" -- "0..*" Usuario
  Usuario "1" -- "0..1" Medico
  Especialidad "1" -- "0..*" Medico
  Medico "1" -- "0..*" Disponibilidad
  Medico "1" -- "0..*" Cita
  Paciente "1" -- "0..*" Cita
  Cita "1" *-- "0..*" Cambio
  Usuario "0..1" -- "0..*" Cambio : registra
  Medico "0..1" -- "0..*" Cambio : anterior
  Medico "1" -- "0..*" Cambio : nuevo
  Paciente "1" -- "0..1" Historia
  Cita "1" -- "0..1" Atencion
  Historia "1" *-- "0..*" Atencion
  Paciente "1" -- "0..*" Factura
  Factura "1" *-- "0..*" Detalle
  Factura "1" -- "0..*" Pago
  Factura "1" -- "0..*" Comprobante
  Pago "0..1" -- "0..1" Comprobante
  Usuario "1" -- "0..*" Notificacion
  Usuario "1" -- "0..*" Reporte
  Usuario "1" -- "0..*" Sesion
  Usuario "1" -- "0..*" Restablecimiento
```

La factura exige al menos un detalle al emitir. La atención pertenece al médico de la cita. El catálogo Especialidad tiene identidad propia.
