# Fase 5 · Prototipo e interfaz

El prototipo HTML, CSS y JavaScript original se trasladó a [page/prototype](../../page/prototype/) y conserva sus pantallas y navegación demostrativa. La página avisa que usa datos ficticios y distingue la confirmación de ejemplo de una recuperación respaldada por correo. La aplicación React utiliza el flujo, la jerarquía y la identidad verde de Clínica Vida como referencia.

| Pantalla del catálogo | Prototipo de Fase 5 | Aplicación operativa de Fase 6 |
| --- | --- | --- |
| Inicio de sesión | Campos y rol seleccionable para explorar | `/login` valida credenciales por API y usa el rol devuelto por el servidor |
| Recuperación | Formulario demostrativo | `/recuperar` solicita enlace SMTP |
| Confirmación | Estado visual de ejemplo | `/correo-solicitado` y `/restablecer` permiten completar el flujo |
| Dashboard de administración | Tarjetas de ejemplo | Inicio con indicadores de MySQL |
| Pacientes | Lista, filtros y formularios en memoria | `/pacientes`, con registro, edición y búsqueda |
| Médicos | Lista y formularios de perfiles | `/medicos`, `/especialidades` y `/disponibilidad` |
| Citas | Agenda y acciones simuladas | `/citas`, con estados oficiales e historial |
| Historias clínicas | Casos de ejemplo | `/historias` y atención en `/citas`, disponibles por autorización |
| Facturación | Facturas y formularios de demostración | `/facturas`, con emisión, abonos, saldo y comprobantes |
| Reportes | Indicadores de muestra | `/reportes`, períodos, resumen y CSV |
| Configuración | Preferencias visuales | `/configuracion`, nombre y teléfono persistentes |
| Dashboard de recepción | Variante de navegación administrativa | Inicio y agenda con módulos de recepción |
| Dashboard de médico | Variante de agenda en memoria | Inicio restringido a la agenda propia y acceso clínico autorizado |

La navegación operativa adapta el menú al ancho de pantalla. Los formularios usan etiquetas y campos requeridos, muestran el resultado de la API y evitan depender de los controles visuales para proteger permisos. Las tablas permiten desplazarse horizontalmente cuando faltan columnas visibles en pantallas estrechas.

Abre el prototipo directamente desde [su página HTML](../../page/prototype/index.html) o mediante `/prototipo/` cuando Compose esté activo. El [PDF anterior](referencia/fase%205.pdf) conserva el catálogo original.
