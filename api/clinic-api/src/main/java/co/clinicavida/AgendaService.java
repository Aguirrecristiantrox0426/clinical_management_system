package co.clinicavida;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.List;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@Service
@Transactional(readOnly = true)
class AgendaService {
    private static final String SELECT = """
            select new co.clinicavida.Views$CitaOut(c.idCita,c.idPaciente,concat(p.nombres,' ',p.apellidos),
                c.idMedico,u.nombre,c.fecha,c.hora,c.horaFin,c.estado,c.motivoConsulta,c.observaciones)
            from Cita c, Paciente p, Medico m, Usuario u
            where c.idPaciente = p.idPaciente and c.idMedico = m.idMedico and m.idUsuario = u.idUsuario
            """;
    private final Store db;
    private final CatalogService catalog;
    private final ZoneId zone;

    AgendaService(Store db, CatalogService catalog, @Value("${clinic.zone}") String zone) {
        this.db = db;
        this.catalog = catalog;
        this.zone = ZoneId.of(zone);
    }

    public List<CitaOut> list(Integer doctorUser, LocalDate date, EstadoCita state) {
        return db.list(CitaOut.class, SELECT + """
                and (?1 is null or m.idUsuario = ?1) and (?2 is null or c.fecha = ?2)
                  and (?3 is null or c.estado = ?3) order by c.fecha desc, c.hora, c.idCita
                """, doctorUser, date, state);
    }

    public CitaOut get(int id, Integer doctorUser) {
        return db.one(CitaOut.class, SELECT + " and c.idCita = ?1 and (?2 is null or m.idUsuario = ?2)", id, doctorUser)
                .orElseThrow(() -> Failure.missing("Cita inexistente o fuera de tu agenda"));
    }

    public List<CambioOut> history(int id, Integer doctorUser) {
        get(id, doctorUser);
        return db.list(Cambio.class, "from Cambio where idCita = ?1 order by idHistorial desc", id)
                .stream().map(Views::out).toList();
    }

    @Transactional
    public CitaOut create(CitaIn input, int actor) {
        var patient = db.get(Paciente.class, input.idPaciente());
        if (patient.estado != Estado.ACTIVO) throw Failure.conflict("El paciente está inactivo");
        var doctor = schedulable(input.idMedico(), input.fecha(), input.hora(), input.horaFin());
        var row = new Cita();
        row.idPaciente = input.idPaciente();
        row.idMedico = input.idMedico();
        row.fecha = input.fecha();
        row.hora = input.hora();
        row.horaFin = input.horaFin();
        row.motivoConsulta = input.motivoConsulta().trim();
        row.estado = EstadoCita.PROGRAMADA;
        row.actualizadoPor = actor;
        db.insert(row);
        notifyDoctor(doctor.idUsuario, "Nueva cita #" + row.idCita + " el " + row.fecha + " a las " + row.hora);
        return get(row.idCita, null);
    }

    @Transactional
    public CitaOut reschedule(int id, Reprogramacion input, int actor) {
        var row = db.lock(Cita.class, id);
        require(row, EstadoCita.PROGRAMADA);
        var doctor = schedulable(input.idMedico(), input.fecha(), input.hora(), input.horaFin());
        if (row.idMedico.equals(input.idMedico()) && row.fecha.equals(input.fecha())
                && row.hora.equals(input.hora()) && row.horaFin.equals(input.horaFin()))
            throw Failure.invalid("Elige un horario o médico diferente");
        if (!row.idMedico.equals(doctor.idMedico))
            notifyDoctor(db.get(Medico.class, row.idMedico).idUsuario, "Cita #" + id + " reasignada");
        row.idMedico = input.idMedico();
        row.fecha = input.fecha();
        row.hora = input.hora();
        row.horaFin = input.horaFin();
        row.observaciones = input.motivo().trim();
        row.actualizadoPor = actor;
        db.flush();
        notifyDoctor(doctor.idUsuario, "Cita #" + id + " reprogramada para " + row.fecha + " a las " + row.hora);
        return get(id, null);
    }

    @Transactional
    public CitaOut cancel(int id, Motivo input, int actor) {
        var row = db.lock(Cita.class, id);
        require(row, EstadoCita.PROGRAMADA);
        row.estado = EstadoCita.CANCELADA;
        row.observaciones = input.motivo().trim();
        row.actualizadoPor = actor;
        db.flush();
        notifyDoctor(db.get(Medico.class, row.idMedico).idUsuario, "Cita #" + id + " cancelada");
        return get(id, null);
    }

    @Transactional
    public CitaOut start(int id, int doctorUser) {
        var row = own(id, doctorUser);
        require(row, EstadoCita.PROGRAMADA);
        row.estado = EstadoCita.EN_ATENCION;
        row.observaciones = null;
        row.actualizadoPor = doctorUser;
        db.flush();
        return get(id, doctorUser);
    }

    @Transactional
    public AtencionOut complete(int id, AtencionIn input, int doctorUser) {
        var row = own(id, doctorUser);
        require(row, EstadoCita.EN_ATENCION);
        db.lock(Paciente.class, row.idPaciente);
        var history = openHistory(row.idPaciente);
        var visit = new Atencion();
        visit.idCita = id;
        visit.idMedico = row.idMedico;
        visit.idHistoria = history.idHistoria;
        visit.motivoConsulta = row.motivoConsulta == null ? "Consulta médica" : row.motivoConsulta;
        visit.diagnostico = input.diagnostico().trim();
        visit.tratamiento = input.tratamiento().trim();
        visit.observaciones = input.observaciones();
        visit.resultado = input.resultado();
        db.insert(visit);
        row.estado = EstadoCita.ATENDIDA;
        row.actualizadoPor = doctorUser;
        db.flush();
        db.refresh(visit);
        return out(visit);
    }

    public HistoriaOut medicalHistory(int patient, int doctorUser) {
        catalog.permitPatient(patient, doctorUser);
        var p = db.get(Paciente.class, patient);
        var h = db.one(Historia.class, "from Historia where idPaciente = ?1", patient);
        return h.map(row -> historyView(p, row)).orElseGet(() ->
                new HistoriaOut(null, patient, p.nombres + " " + p.apellidos, null, List.of()));
    }

    @Transactional
    public HistoriaOut createHistory(int patient, int doctorUser) {
        catalog.permitPatient(patient, doctorUser);
        var p = db.lock(Paciente.class, patient);
        return historyView(p, openHistory(patient));
    }

    private HistoriaOut historyView(Paciente p, Historia h) {
        var notes = db.list(Atencion.class, "from Atencion where idHistoria = ?1 order by fechaAtencion desc, idAtencion desc",
                h.idHistoria).stream().map(Views::out).toList();
        return new HistoriaOut(h.idHistoria, h.idPaciente, p.nombres + " " + p.apellidos, h.fechaApertura, notes);
    }

    private Historia openHistory(int patient) {
        return db.one(Historia.class, "from Historia where idPaciente = ?1", patient).orElseGet(() -> {
            var row = new Historia();
            row.idPaciente = patient;
            db.insert(row);
            db.refresh(row);
            return row;
        });
    }

    private Cita own(int id, int doctorUser) {
        var row = db.lock(Cita.class, id);
        if (db.get(Medico.class, row.idMedico).idUsuario != doctorUser)
            throw Failure.denied("La cita está asignada a otro médico");
        return row;
    }

    private Medico schedulable(int doctorId, LocalDate date, LocalTime start, LocalTime end) {
        if (!start.isBefore(end)) throw Failure.invalid("El inicio debe ser anterior al fin");
        if (LocalDateTime.of(date, start).isBefore(LocalDateTime.now(zone).withSecond(0).withNano(0)))
            throw Failure.invalid("Selecciona una fecha y hora a partir del momento actual");
        var doctor = db.lock(Medico.class, doctorId);
        if (doctor.estado != Estado.ACTIVO || db.get(Usuario.class, doctor.idUsuario).estado != Estado.ACTIVO)
            throw Failure.conflict("El médico o su cuenta se encuentra inactivo");
        return doctor;
    }

    private static void require(Cita row, EstadoCita expected) {
        if (row.estado != expected) throw Failure.conflict("La cita debe estar en estado " + expected);
    }

    private void notifyDoctor(int user, String message) {
        var row = new Notificacion();
        row.idUsuario = user;
        row.tipo = "CITA";
        row.mensaje = message;
        row.estado = EstadoAviso.ENVIADA;
        db.insert(row);
    }
}
