# Fase 1 · Diagnóstico y alcance

Clínica Vida reúne la agenda, los datos de pacientes, la atención médica y la facturación en una aplicación web para el personal de la clínica. El registro disperso de citas, atenciones y pagos dificulta comprobar la disponibilidad, consultar antecedentes o reconstruir el saldo de una factura. Centralizar los registros permite aplicar las mismas reglas al programar, atender y cobrar, además de identificar los cambios que quedan en el historial.

## Objetivos

**General.** Desarrollar un sistema web para gestionar la operación administrativa y clínica de Clínica Vida con acceso según el rol y una base de datos persistente.

- Registrar pacientes, cuentas y profesionales con datos consistentes y un catálogo de especialidades.
- Programar y reprogramar citas según el horario médico, conservar cancelaciones y registrar cambios.
- Vincular cada atención con la cita y la historia clínica de un paciente autorizado.
- Emitir facturas, registrar abonos recibidos y conservar documentos cuando se anule una factura.
- Dar al personal acceso a sus indicadores, avisos y funciones autorizadas.

## Actores y módulos

| Actor | Responsabilidades |
| --- | --- |
| Administración | Cuentas, roles, pacientes, médicos, especialidades, disponibilidad, agenda, facturación, anulaciones, reportes, avisos y configuración. |
| Recepción | Pacientes, consulta de médicos y franjas, programación, reprogramación y cancelación de citas, emisión de facturas, abonos y comprobantes. |
| Médico | Agenda asignada, datos de pacientes autorizados, atención e historia clínica. |
| Paciente | Beneficiario indirecto que solicita atención y recibe los soportes por medio del personal. |

El alcance incluye autenticación y recuperación, pacientes, médicos, catálogo de especialidades, disponibilidad, agenda, historias y atenciones, facturas y pagos, reportes, paneles, avisos internos y configuración. El registro de pagos se hace después de recibirlos por medios externos. El portal de pacientes y el procesamiento de pagos electrónicos quedan fuera de esta versión.

## Historias de usuario

Se conservan los identificadores HU-01 a HU-20 del documento del equipo. La ampliación HU-21 a HU-26 incorpora facturación y comprobantes conforme al alcance de la guía. Cada historia se vincula con un criterio verificable en [Fase 2](../fase-2/README.md).

| HU | Actor principal | Necesidad |
| --- | --- | --- |
| HU-01 a HU-03 | Recepción | Registrar, buscar y actualizar pacientes. |
| HU-04 a HU-07 | Administración y recepción | Registrar y actualizar perfiles médicos, consultar especialidades y administrar franjas. |
| HU-08 a HU-11 | Recepción y administración | Programar, consultar, reprogramar y cancelar citas con historial. |
| HU-12 a HU-14 | Médico | Consultar pacientes autorizados, atender y consultar atenciones previas. |
| HU-15 a HU-16 | Administración | Administrar cuentas y asignar roles. |
| HU-17 a HU-18 | Personal | Acceder al sistema y recuperar la contraseña. |
| HU-19 | Administración y personal | Generar avisos y consultar la bandeja propia. |
| HU-20 | Administración | Consultar y exportar reportes. |
| HU-21 | Recepción | Crear un borrador de factura. |
| HU-22 | Recepción | Consultar facturas y detalles. |
| HU-23 | Recepción | Emitir una factura con uno o más conceptos. |
| HU-24 | Recepción | Registrar abonos conforme al saldo. |
| HU-25 | Administración | Anular facturas conservando el historial. |
| HU-26 | Recepción | Consultar e imprimir comprobantes. |

Documento anterior de referencia en [los archivos de la Fase 1](referencia/).
