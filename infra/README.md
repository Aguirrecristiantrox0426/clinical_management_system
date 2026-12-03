# Infraestructura

El [Compose raíz](../compose.yaml) define MySQL 8, API, Nginx y Mailpit de desarrollo. MySQL conserva los datos en el volumen `mysql-data`. La API espera la salud de MySQL, aplica Flyway y valida el esquema con Hibernate. El navegador se comunica con Nginx y este pasa las solicitudes REST a la API.

- [Migraciones](database/migrations/)
- [Imágenes y configuración de proxy](docker/)
- [Instalación y operación](../docs/fase-6/ejecucion.md)
- [Modelo de datos](../docs/fase-4/README.md)
