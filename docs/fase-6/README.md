# Fase 6 · Implementación

El monolito modular usa Java 21, Spring Boot, Spring Security, Spring Data JPA con Hibernate y Flyway. React y TypeScript entregan la aplicación. Nginx comparte el origen con la API para las solicitudes web y sirve el prototipo en una ruta propia. MySQL 8 conserva los datos en un volumen.

```mermaid
flowchart LR
  U[Personal] --> W[Nginx]
  W --> A[app · React]
  W --> P[page · prototipo]
  A -->|REST JSON y JWT| B[api · Spring Boot]
  W -->|Proxy /api| B
  B -->|JPA y Flyway| D[(infra · MySQL 8)]
  B -->|Recuperación SMTP| M[Servidor SMTP]
  T[tool · PowerShell] --> W & B & D
```

| Componente | Responsabilidad |
| --- | --- |
| [api](../../api/clinic-api/) | DTOs validados, controladores REST, servicios por dominio, repositorios y entidades. |
| [app](../../app/frontend/) | Interfaz, navegación por rol y solicitudes autenticadas. |
| [page](../../page/prototype/) | Prototipo conservado como referencia visual independiente de los datos operativos. |
| [infra](../../infra/) | Compose, imágenes, volumen y migraciones MySQL. |
| [tool](../../tool/) | Preparación, operación y validación aislada. |
| [docs](../) | Trazabilidad, instalación, API, base de datos y pruebas. |

- [Instalación y operación](ejecucion.md)
- [API y permisos](api.md)
- [Guía del personal](usuario.md)
- [Pruebas y evidencia](pruebas.md)

## Decisiones incorporadas

Se partió de `origin/main` con los cambios de Fases 1 a 3, el pull request #4 de la base de datos y el prototipo de Fase 5. La documentación vigente está agrupada por fases en `docs/`. Dentro de cada fase, `referencia/` conserva sus Word, PDF y fuentes previos. El HTML del prototipo está en `page/prototype`.

Se mantienen los tres roles y las reglas de facturación previas. La reprogramación queda en una tabla de historial. Se separan especialidades e historias clínicas. La recuperación utiliza SMTP configurable. Mailpit permite comprobar la entrega durante el trabajo local. La exportación del reporte es CSV, y los comprobantes administrativos se pueden imprimir desde la aplicación.
