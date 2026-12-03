package co.clinicavida;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@Service
@Transactional(readOnly = true)
class OperationsService {
    record Indicador(String etiqueta, long valor) { }
    record Panel(LocalDate fecha, List<Indicador> indicadores, List<CitaOut> agenda) { }
    record Resumen(LocalDate desde, LocalDate hasta, long programadas, long enAtencion, long atendidas,
                   long canceladas, long facturas, BigDecimal pagosRegistrados) { }

    private final Store db;
    private final AgendaService agenda;
    private final ZoneId zone;

    OperationsService(Store db, AgendaService agenda, @Value("${clinic.zone}") String zone) {
        this.db = db;
        this.agenda = agenda;
        this.zone = ZoneId.of(zone);
    }

    public Panel dashboard(Perfil role, int user) {
        var day = LocalDate.now(zone);
        var today = agenda.list(role == Perfil.MEDICO ? user : null, day, null);
        var pending = today.stream().filter(c -> c.estado() == EstadoCita.PROGRAMADA).count();
        var treated = today.stream().filter(c -> c.estado() == EstadoCita.ATENDIDA).count();
        var indicators = switch (role) {
            case MEDICO -> List.of(new Indicador("Mis citas hoy", today.size()), new Indicador("Por atender", pending),
                    new Indicador("Atendidas hoy", treated));
            case ADMINISTRADOR -> List.of(new Indicador("Citas hoy", today.size()), new Indicador("Pacientes activos", activePatients()),
                    new Indicador("Médicos activos", db.count("select count(m) from Medico m where m.estado = ?1", Estado.ACTIVO)),
                    new Indicador("Facturas emitidas", issuedInvoices()));
            case RECEPCIONISTA -> List.of(new Indicador("Citas hoy", today.size()), new Indicador("Por atender", pending),
                    new Indicador("Pacientes activos", activePatients()), new Indicador("Facturas emitidas", issuedInvoices()));
        };
        return new Panel(day, indicators, today);
    }

    private long activePatients() {
        return db.count("select count(p) from Paciente p where p.estado = ?1", Estado.ACTIVO);
    }

    private long issuedInvoices() {
        return db.count("select count(f) from Factura f where f.estado = ?1", EstadoFactura.EMITIDA);
    }

    public Resumen report(LocalDate from, LocalDate to) {
        LocalDate end = to == null ? LocalDate.now(zone) : to;
        LocalDate start = from == null ? end.withDayOfMonth(1) : from;
        if (start.isAfter(end) || end.isAfter(start.plusYears(5)))
            throw Failure.invalid("Selecciona un intervalo de hasta cinco años");
        var first = start.atStartOfDay();
        var exclusive = end.plusDays(1).atStartOfDay();
        var paid = db.one(BigDecimal.class, "select sum(p.valor) from Pago p where p.fecha >= ?1 and p.fecha < ?2",
                first, exclusive).orElse(BigDecimal.ZERO);
        return new Resumen(start, end, count(start, end, EstadoCita.PROGRAMADA), count(start, end, EstadoCita.EN_ATENCION),
                count(start, end, EstadoCita.ATENDIDA), count(start, end, EstadoCita.CANCELADA),
                db.count("select count(f) from Factura f where f.fecha >= ?1 and f.fecha < ?2 and f.estado <> ?3",
                        first, exclusive, EstadoFactura.BORRADOR), paid);
    }

    @Transactional
    public Resumen registerReport(LocalDate from, LocalDate to, int user) {
        var summary = report(from, to);
        var log = new Reporte();
        log.idUsuario = user;
        log.tipo = "Resumen de citas y facturación";
        log.formato = "CSV";
        log.estado = EstadoReporte.GENERADO;
        db.insert(log);
        return summary;
    }

    public List<ReporteOut> reportHistory() {
        return db.list(Reporte.class, "from Reporte order by idReporte desc").stream().map(Views::out).toList();
    }

    public List<ConfiguracionOut> config() {
        return db.list(Configuracion.class, "from Configuracion order by clave").stream().map(Views::out).toList();
    }

    @Transactional
    public List<ConfiguracionOut> saveConfig(ConfigIn input) {
        db.lock(Configuracion.class, "nombre_clinica").valor = input.nombreClinica().trim();
        db.lock(Configuracion.class, "telefono_clinica").valor = input.telefonoClinica().trim();
        return config();
    }

    public List<NotificacionOut> notifications(int user) {
        return db.list(Notificacion.class, "from Notificacion where idUsuario = ?1 order by idNotificacion desc", user)
                .stream().map(Views::out).toList();
    }

    @Transactional
    public NotificacionOut notify(AvisoIn input) {
        if (db.get(Usuario.class, input.idUsuario()).estado != Estado.ACTIVO)
            throw Failure.conflict("El destinatario está inactivo");
        var row = new Notificacion();
        row.idUsuario = input.idUsuario();
        row.tipo = input.tipo().trim();
        row.mensaje = input.mensaje().trim();
        row.estado = EstadoAviso.ENVIADA;
        db.insert(row);
        db.refresh(row);
        return out(row);
    }

    @Transactional
    public NotificacionOut read(int id, int user) {
        var row = db.lock(Notificacion.class, id);
        if (row.idUsuario != user) throw Failure.missing("La notificación no existe en tu bandeja");
        row.estado = EstadoAviso.LEIDA;
        return out(row);
    }

    private long count(LocalDate from, LocalDate to, EstadoCita status) {
        return db.count("select count(c) from Cita c where c.fecha between ?1 and ?2 and c.estado = ?3", from, to, status);
    }
}
