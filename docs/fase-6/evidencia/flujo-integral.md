# Resultado del flujo integrado

Verificación ejecutada en MySQL 8.0.46 con datos ficticios el 2 de diciembre de 2026.

- [x] Nginx entrega la aplicación React compilada
- [x] Prototipo accesible desde /prototipo/
- [x] API conectada a la base de datos
- [x] Swagger publica el contrato de citas
- [x] MySQL 8.0.46 y tres migraciones Flyway aplicadas
- [x] JWT emitido para administrador y API protegida
- [x] Indicadores diferenciados por rol
- [x] Catálogo y perfil médico disponibles en recepción
- [x] 403 por rol para usuarios, facturación y configuración
- [x] Paciente persistido, duplicado rechazado y acceso clínico condicionado a una cita
- [x] Cita visible en la agenda médica. MySQL rechaza traslapes y citas fuera de disponibilidad
- [x] Reprogramación conserva el estado y registra el intervalo anterior y el nuevo
- [x] La cita cancelada se conserva y libera la franja
- [x] Atención y nota guardadas en la historia. Recepción no puede atender
- [x] Factura emitida con dos detalles, impuestos y comprobante
- [x] Abonos parciales y exactos registrados. Pago superior al saldo rechazado
- [x] Anulación exclusiva de administración conserva documentos y bloquea pagos
- [x] Exportación CSV, configuración y notificaciones integradas
- [x] Recuperación por correo, enlace de un único uso y revocación de sesión anterior
- [x] Pacientes, facturas, pagos y sesión persisten al reiniciar MySQL y la API
- [x] Cierre de sesión revoca el JWT en el servidor
