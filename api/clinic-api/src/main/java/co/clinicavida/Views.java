package co.clinicavida;

import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import static co.clinicavida.Domain.*;

final class Views {
    private Views() { }

    record RolOut(Integer idRol, String nombre, String descripcion, Estado estado) { }
    static RolOut out(Rol x) {
        return new RolOut(x.idRol, x.nombre, x.descripcion, x.estado);
    }

    record PacienteOut(Integer idPaciente, String documento, String nombres, String apellidos, LocalDate fechaNacimiento, String sexo, String telefono, String correo, String direccion, Estado estado) { }
    static PacienteOut out(Paciente x) {
        return new PacienteOut(x.idPaciente, x.documento, x.nombres, x.apellidos, x.fechaNacimiento, x.sexo, x.telefono, x.correo, x.direccion, x.estado);
    }

    record EspecialidadOut(Integer idEspecialidad, String nombre, String descripcion, Estado estado) { }
    static EspecialidadOut out(Especialidad x) {
        return new EspecialidadOut(x.idEspecialidad, x.nombre, x.descripcion, x.estado);
    }

    record DisponibilidadOut(Integer idDisponibilidad, Integer idMedico, Dia diaSemana, LocalTime horaInicio, LocalTime horaFin, Estado estado) { }
    static DisponibilidadOut out(Disponibilidad x) {
        return new DisponibilidadOut(x.idDisponibilidad, x.idMedico, x.diaSemana, x.horaInicio, x.horaFin, x.estado);
    }

    record CambioOut(Integer idHistorial, Integer idCita, Integer idUsuario, Operacion operacion, LocalDateTime fechaCambio, String estadoAnterior, String estadoNuevo, Integer idMedicoAnterior, Integer idMedicoNuevo, LocalDate fechaAnterior, LocalDate fechaNueva, LocalTime horaAnterior, LocalTime horaNueva, LocalTime horaFinAnterior, LocalTime horaFinNueva, String motivo) { }
    static CambioOut out(Cambio x) {
        return new CambioOut(x.idHistorial, x.idCita, x.idUsuario, x.operacion, x.fechaCambio, x.estadoAnterior, x.estadoNuevo, x.idMedicoAnterior, x.idMedicoNuevo, x.fechaAnterior, x.fechaNueva, x.horaAnterior, x.horaNueva, x.horaFinAnterior, x.horaFinNueva, x.motivo);
    }

    record AtencionOut(Integer idAtencion, Integer idCita, Integer idMedico, Integer idHistoria, LocalDateTime fechaAtencion, String motivoConsulta, String observaciones, String resultado, String diagnostico, String tratamiento) { }
    static AtencionOut out(Atencion x) {
        return new AtencionOut(x.idAtencion, x.idCita, x.idMedico, x.idHistoria, x.fechaAtencion, x.motivoConsulta, x.observaciones, x.resultado, x.diagnostico, x.tratamiento);
    }

    record DetalleOut(Integer idDetalle, Integer idFactura, String concepto, Integer cantidad, BigDecimal valorUnitario, BigDecimal subtotal) { }
    static DetalleOut out(Detalle x) {
        return new DetalleOut(x.idDetalle, x.idFactura, x.concepto, x.cantidad, x.valorUnitario, x.subtotal);
    }

    record PagoOut(Integer idPago, Integer idFactura, LocalDateTime fecha, BigDecimal valor, String metodoPago) { }
    static PagoOut out(Pago x) {
        return new PagoOut(x.idPago, x.idFactura, x.fecha, x.valor, x.metodoPago);
    }

    record ComprobanteOut(Integer idComprobante, Integer idFactura, Integer idPago, String numero, LocalDateTime fecha, TipoComprobante tipo) { }
    static ComprobanteOut out(Comprobante x) {
        return new ComprobanteOut(x.idComprobante, x.idFactura, x.idPago, x.numero, x.fecha, x.tipo);
    }

    record NotificacionOut(Integer idNotificacion, Integer idUsuario, String tipo, String mensaje, LocalDateTime fechaEnvio, EstadoAviso estado) { }
    static NotificacionOut out(Notificacion x) {
        return new NotificacionOut(x.idNotificacion, x.idUsuario, x.tipo, x.mensaje, x.fechaEnvio, x.estado);
    }

    record ReporteOut(Integer idReporte, Integer idUsuario, String tipo, LocalDateTime fechaGeneracion, String formato, EstadoReporte estado) { }
    static ReporteOut out(Reporte x) {
        return new ReporteOut(x.idReporte, x.idUsuario, x.tipo, x.fechaGeneracion, x.formato, x.estado);
    }

    record ConfiguracionOut(String clave, String valor) { }
    static ConfiguracionOut out(Configuracion x) {
        return new ConfiguracionOut(x.clave, x.valor);
    }

    record UsuarioOut(int idUsuario, String nombre, String correo, Perfil rol, Estado estado, LocalDateTime fechaCreacion) { }
    record MedicoOut(int idMedico, int idUsuario, String nombre, String correo, String documento,
                     int idEspecialidad, String especialidad, String numeroRegistro, String telefono, Estado estado) { }
    record CitaOut(int idCita, int idPaciente, String paciente, int idMedico, String medico, LocalDate fecha,
                   LocalTime hora, LocalTime horaFin, EstadoCita estado, String motivoConsulta, String observaciones) { }
    record HistoriaOut(Integer idHistoria, int idPaciente, String paciente, LocalDateTime fechaApertura, List<AtencionOut> atenciones) { }
    record FacturaOut(int idFactura, int idPaciente, String paciente, String numero, LocalDateTime fecha,
                      BigDecimal subtotal, BigDecimal impuestos, BigDecimal total, BigDecimal pagado, BigDecimal saldo,
                      EstadoFactura estado, LocalDateTime fechaAnulacion) { }
    record FacturaDetalle(FacturaOut factura, List<DetalleOut> detalles, List<PagoOut> pagos, List<ComprobanteOut> comprobantes) { }
}
