# Instalación, ejecución y mantenimiento

## Requisitos

- Docker Desktop con motor Linux y el complemento Docker Compose.
- PowerShell 7 (`pwsh`) para usar las herramientas.
- Acceso a los repositorios de dependencias durante la primera compilación.
- Puertos de loopback 8086 para la web y 8026 para el buzón local, o valores libres configurados en `.env`.

## Arranque desde cero

Desde la raíz del repositorio, ejecuta en PowerShell:

```powershell
pwsh -File ./tool/scripts/clinica.ps1 preparar
pwsh -File ./tool/scripts/clinica.ps1 iniciar
pwsh -File ./tool/scripts/clinica.ps1 validar
```

El asistente `preparar` solicita correo y contraseña iniciales, genera la clave JWT y las contraseñas de MySQL, y escribe el archivo local `.env`. El primer arranque crea la cuenta Administrador solo si la base aún carece de administradores. Para entrar, abre [la aplicación](http://localhost:8086/) y usa las credenciales que configuraste.

| Dirección local | Servicio |
| --- | --- |
| [http://localhost:8086](http://localhost:8086/) | Aplicación operativa |
| [http://localhost:8086/prototipo/](http://localhost:8086/prototipo/) | Prototipo de Fase 5 |
| [http://localhost:8086/swagger-ui.html](http://localhost:8086/swagger-ui.html) | Swagger UI |
| [http://localhost:8086/actuator/health](http://localhost:8086/actuator/health) | Estado de la API |
| [http://localhost:8026](http://localhost:8026/) | Mailpit para correo de recuperación durante desarrollo |

## Variables de entorno

| Variables | Función |
| --- | --- |
| CLINIC_DB_PASSWORD, CLINIC_DB_ROOT_PASSWORD | Claves de MySQL. Al reutilizar el volumen, conserva las claves válidas de la instancia. |
| CLINIC_JWT_SECRET | Clave Base64 de al menos 32 bytes. Cambiarla invalida los JWT anteriores. |
| CLINIC_ADMIN_EMAIL, CLINIC_ADMIN_PASSWORD | Primera cuenta administradora. El cambio de una cuenta existente se hace desde el sistema. |
| CLINIC_WEB_PORT y CLINIC_PUBLIC_URL | Puerto local y URL base de los enlaces enviados. Actualiza ambas si cambias el puerto. |
| CLINIC_SMTP_HOST, CLINIC_SMTP_PORT | Servidor SMTP. Los valores locales son `mail` y `1025`. |
| CLINIC_SMTP_AUTH, CLINIC_SMTP_TLS, CLINIC_SMTP_USERNAME, CLINIC_SMTP_PASSWORD, CLINIC_MAIL_FROM | Opciones para un SMTP autorizado y su remitente. Para usar otro SMTP, quita el perfil local, configura estos valores y usa la URL de la instalación. |
| COMPOSE_PROFILES, CLINIC_MAIL_PORT | Activan y exponen el buzón Mailpit de desarrollo. |

La configuración incluida publica únicamente la interfaz de loopback. Un despliegue accesible desde otra máquina requiere su propio proxy HTTPS, gestión de secretos y configuración SMTP.

## Operación

```powershell
pwsh -File ./tool/scripts/clinica.ps1 base
pwsh -File ./tool/scripts/clinica.ps1 migrar
pwsh -File ./tool/scripts/clinica.ps1 validar
pwsh -File ./tool/scripts/clinica.ps1 logs
pwsh -File ./tool/scripts/clinica.ps1 detener
```

`base` inicia MySQL. `migrar` reconstruye la API y aplica versiones pendientes al arrancar. `validar` comprueba contenedores, salud, versión de servidor e historial de Flyway. `logs` muestra el diagnóstico reciente. `detener` quita contenedores y conserva el volumen de datos.

Para repetir la validación integral en una base aislada, ejecuta `pwsh -File ./tool/scripts/clinica.ps1 probar`. En el build de las imágenes también se ejecutan JUnit y Vitest. [Detalles de las pruebas](pruebas.md).

## Solución de problemas

| Situación | Acción |
| --- | --- |
| Docker informa que el motor no responde | Abre Docker Desktop, espera el motor Linux y vuelve a iniciar. |
| Puerto ocupado | Cambia CLINIC_WEB_PORT y CLINIC_PUBLIC_URL en `.env`. Si el conflicto es del buzón, cambia CLINIC_MAIL_PORT. |
| API enferma | Ejecuta `logs` y `validar`. Verifica las credenciales configuradas en el volumen y el último estado de Flyway. |
| Un enlace de recuperación abre otra dirección | Comprueba CLINIC_PUBLIC_URL, reinicia la API y solicita un enlace nuevo. |
| Correo de recuperación sin mensaje | En local, abre Mailpit. En otro entorno, comprueba el remitente, el host, el puerto y la autenticación SMTP. |
| Respuesta 403 | Comprueba el rol y el vínculo con la cita. El administrador puede revisar el rol y estado de las cuentas. |
| Compilación local de React | Usa Node 22.12 o posterior. Ejecuta `npm ci`, `npm test` y `npm run build` en `app/frontend`. |
