# Aplicación de Clínica Vida

React y TypeScript, con compilación Vite. Los módulos consumen la API en el mismo origen. La aplicación mantiene la sesión del JWT en la pestaña y extrae el rol del servidor.

Con el sistema corriendo mediante [Compose](../../docs/fase-6/ejecucion.md), puedes ejecutar `npm ci` y `npm run dev` desde esta carpeta. Vite reenvía `/api` a `http://localhost:8086`; modifica el proxy en `vite.config.ts` si cambiaste el puerto. `npm test` valida componentes y `npm run build` genera los archivos compilados.
