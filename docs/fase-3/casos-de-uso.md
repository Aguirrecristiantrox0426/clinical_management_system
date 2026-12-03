# Casos de uso por actor

```mermaid
flowchart LR
  A["Administración"]
  R["Recepción"]
  M["Médico"]
  P["Paciente · actor indirecto"]
  subgraph CV["Clínica Vida"]
    S(["Acceder y recuperar contraseña"])
    U(["Gestionar usuarios y roles"])
    C(["Gestionar y consultar pacientes"])
    D(["Gestionar médicos, especialidades y disponibilidad"])
    F(["Consultar médicos y horarios"])
    G(["Programar, reprogramar y cancelar citas"])
    E(["Consultar agenda propia"])
    H(["Abrir y consultar historias autorizadas"])
    T(["Registrar atención"])
    I(["Crear y emitir factura"])
    B(["Registrar pagos y consultar comprobantes"])
    N(["Anular factura"])
    O(["Consultar panel y notificaciones"])
    K(["Administrar configuración, reportes y avisos"])
  end
  A --> S & U & C & D & G & I & B & N & O & K
  R --> S & C & F & G & I & B & O
  M --> S & E & H & T & O
  P -. "recibe atención" .-> T
  P -. "recibe soportes del personal" .-> B
  T -. "incorpora la nota" .-> H
```
