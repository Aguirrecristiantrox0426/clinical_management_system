# Pruebas y evidencias

Validación local con Docker Desktop, Java 21 y MySQL 8.0.46 el 2 de diciembre de 2026. Los datos de las pruebas son ficticios.

| Validación | Cobertura |
| --- | --- |
| JUnit y Mockito | Cuatro pruebas de reglas de agenda, factura anulada, identidad del JWT y bloqueo de intentos. |
| Vitest y React Testing Library | Cuatro pruebas de inicio de sesión, errores, acceso por rol y envío de formularios. |
| Docker Compose y API | 21 comprobaciones. Instalación desde vacío, Flyway V1 a V3, roles y paneles, pacientes, médicos, agenda, historia clínica, facturación, recuperación, notificaciones, reportes y persistencia. |
| Playwright | Cuatro escenarios por motor en Chromium 158, Firefox 159 y WebKit 27.2, con anchos de 1440 y 390 píxeles. |
| Migración anterior | El esquema de 13 tablas se tomó como línea base. Las migraciones 2 y 3 conservaron los datos de agenda, atención y facturación. |

## Flujo integrado

La prueba inicia MySQL, API, web y Mailpit. Autentica administración, recepción y médico. Registra especialidad, perfil, franja y paciente. Programa y reprograma una cita, consulta su historial y verifica el rechazo de traslapes. Comprueba que la agenda médica solo permite atender citas asignadas. Después genera una factura de 100 COP, registra tres abonos y verifica el rechazo de un pago en exceso y de un nuevo abono sobre una factura anulada.

También prueba la exportación CSV, configuración, avisos y recuperación por correo con código de un solo uso. Elimina y vuelve a crear los contenedores con el mismo volumen y confirma que se conservan pacientes, facturas, pagos y la sesión. El cierre de sesión revoca el JWT. [Resultado de las 21 comprobaciones](evidencia/flujo-integral.md).

## Migración desde la Fase 4

| Consulta después de aplicar las migraciones | Resultado |
| --- | --- |
| Historial Flyway | V1 línea base. V2 y V3 aplicadas. |
| Cita con estado anterior REPROGRAMADA | Estado PROGRAMADA y operación REPROGRAMACION conservada en el historial. |
| Especialidad del médico de prueba | Medicina general, asociada mediante FK. |
| Atención previa | Vinculada a la historia clínica del paciente 1. |
| Factura de prueba | Conservó 2 detalles, 2 pagos y 3 comprobantes. |

## Navegadores

Las tres ejecuciones verificaron creación de paciente y lectura de los datos al recargar, consulta de comprobantes, cierre de sesión, navegación médica en móvil e interacción con la recuperación de ejemplo del prototipo.

Se renderizaron los 11 bloques Mermaid de la documentación.

- [Registro de pacientes en escritorio](evidencia/pacientes-escritorio.png)
- [Historia clínica en tamaño móvil](evidencia/historia-movil.png)

## Incidencias resueltas

- El reinicio simultáneo podía iniciar la API antes del nuevo arranque de MySQL. Se volvió a ejecutar Compose con la condición de salud y se verificó la conservación de datos.
- El aislamiento del prototipo interfería con sus formularios locales. Se habilitó su evento de envío dentro del aislamiento y se mantuvo la restricción de conexiones y destinos externos.
- La salud de la API dependía de la conectividad SMTP incluso cuando se conservaban las demás funciones. La validación de disponibilidad ahora verifica la API y MySQL, mientras que el envío se comprueba en su propio flujo.

## Reproducir

```powershell
pwsh -File ./tool/scripts/clinica.ps1 probar
pwsh -File ./tool/validation/migracion-fase4.ps1
```

Para generar capturas, ejecuta `pwsh -File ./tool/validation/flujo.ps1 -DejarIniciado` y copia la ruta del archivo de entorno que se indica al terminar. Luego, dentro de `app/frontend`, ejecuta:

```powershell
npm ci
npx playwright install chromium firefox webkit
npm run test:navegador -- "RUTA_DEL_ARCHIVO_DE_ENTORNO"
```

Puedes elegir el motor con la variable `CLINIC_QA_BROWSER` (`chromium`, `firefox` o `webkit`). La prueba deja las capturas en `tool/validation/artifacts`. Para detener la instancia de pruebas, usa el proyecto y el archivo de entorno que indicó el script con `docker compose -p PROYECTO --env-file ARCHIVO down`.
