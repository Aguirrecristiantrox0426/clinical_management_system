# Herramientas

`scripts/clinica.ps1` prepara, inicia, detiene, inicializa la base, migra, valida, ejecuta pruebas y consulta logs. Ejecuta desde PowerShell 7 según la [guía de instalación](../docs/fase-6/ejecucion.md).

`validation/flujo.ps1` crea un proyecto de Compose aislado con credenciales temporales y puertos disponibles. Ejecuta el flujo integral a través de Nginx y luego detiene sus contenedores conservando su volumen. Para guardar el resumen, usa `-Evidencia <ruta-al-archivo>`. Para diagnóstico puedes usar `-DejarIniciado` y consultar la instancia de prueba indicada en pantalla.

`validation/migracion-fase4.ps1` comprueba la migración desde una copia temporal con los datos ficticios de la Fase 4 y verifica el historial, las especialidades, las atenciones y la facturación conservada.
