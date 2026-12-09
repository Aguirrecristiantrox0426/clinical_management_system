# Clínica Vida · Sistema de Gestión de Clínica

Proyecto académico del SENA para administrar pacientes, médicos, disponibilidad, citas, historias clínicas y facturación. El personal entra con un rol de administración, recepción o médico. Los pagos se registran después de recibirse por medios externos.

## Iniciar en Windows

Abre Docker Desktop. En PowerShell 7, desde la raíz del repositorio, ejecuta:

```powershell
pwsh -File ./tool/scripts/clinica.ps1 preparar
pwsh -File ./tool/scripts/clinica.ps1 iniciar
```

Abre [Clínica Vida](http://localhost:8086/) con el correo y la contraseña que definiste en el primer paso. Desde esta cuenta puedes crear usuarios de recepción y médicos. El [prototipo de Fase 5](http://localhost:8086/prototipo/) y [Swagger UI](http://localhost:8086/swagger-ui.html) están disponibles en rutas separadas.

```powershell
pwsh -File ./tool/scripts/clinica.ps1 validar
pwsh -File ./tool/scripts/clinica.ps1 probar
pwsh -File ./tool/scripts/clinica.ps1 detener
```

`validar` comprueba API, MySQL y migraciones. `probar` usa una base independiente para recorrer los módulos. `detener` conserva el volumen de MySQL.

## Estructura

| Componente | Contenido |
| --- | --- |
| [api](api/clinic-api/) | Spring Boot, seguridad JWT, REST, JPA y Swagger |
| [app](app/frontend/) | React, TypeScript y pruebas Vitest |
| [page](page/prototype/) | HTML, CSS y JavaScript del prototipo |
| [infra](infra/) | Imágenes, migraciones Flyway y configuración de despliegue local |
| [tool](tool/) | Preparación, operación y pruebas integrales |
| [docs](docs/) | Documentación vigente de las fases 1 a 6 |

[Instalación y solución de problemas](docs/fase-6/ejecucion.md) · [Guía del personal](docs/fase-6/usuario.md) · [API](docs/fase-6/api.md) · [Esquema MySQL](docs/fase-4/README.md) · [Evidencias](docs/fase-6/pruebas.md)

## Equipo

- Juan David Chaux Cantillo
- Jeison Camilo Dueñas Lozano
- Cristian Camilo Aguirre Perdomo

SENA · Análisis y Desarrollo de Software · Neiva, Huila · 2026
