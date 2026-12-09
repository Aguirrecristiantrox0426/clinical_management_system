package co.clinicavida;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@Service
@Transactional(readOnly = true)
class CatalogService {
    private final Store db;
    private final AuthService auth;

    CatalogService(Store db, AuthService auth) { this.db = db; this.auth = auth; }

    public List<RolOut> roles() { return db.list(Rol.class, "from Rol order by nombre").stream().map(Views::out).toList(); }
    public List<UsuarioOut> users() {
        return db.list(Usuario.class, "from Usuario order by nombre, idUsuario").stream().map(this::user).toList();
    }
    public UsuarioOut user(int id) { return user(db.get(Usuario.class, id)); }
    private UsuarioOut user(Usuario row) {
        return new UsuarioOut(row.idUsuario, row.nombre, row.correo,
                Perfil.valueOf(db.get(Rol.class, row.idRol).nombre), row.estado, row.fechaCreacion);
    }

    @Transactional
    public UsuarioOut saveUser(Integer id, UsuarioIn input, int actor) {
        var adminRole = role(Perfil.ADMINISTRADOR);
        db.lock(Rol.class, adminRole.idRol);
        var row = id == null ? new Usuario() : db.lock(Usuario.class, id);
        var newRole = role(input.rol());
        if (id != null && row.idRol.equals(adminRole.idRol) && row.estado == Estado.ACTIVO
                && (input.rol() != Perfil.ADMINISTRADOR || input.estado() != Estado.ACTIVO)
                && db.count("select count(u) from Usuario u where u.idRol = ?1 and u.estado = ?2", adminRole.idRol, Estado.ACTIVO) <= 1)
            throw Failure.conflict("La clínica requiere un administrador activo");
        if (id != null && id == actor && (input.rol() != Perfil.ADMINISTRADOR || input.estado() != Estado.ACTIVO))
            throw Failure.conflict("Tu cuenta debe conservar el acceso de administrador");
        if (id != null && input.rol() != Perfil.MEDICO &&
                db.count("select count(m) from Medico m where m.idUsuario = ?1", id) > 0)
            throw Failure.conflict("Una cuenta vinculada a un médico debe conservar su rol");
        boolean revoke = id != null && (!row.idRol.equals(newRole.idRol) || row.estado != input.estado() ||
                !row.correo.equals(AuthService.normalizar(input.correo())) || input.contrasena() != null);
        row.idRol = newRole.idRol;
        row.nombre = input.nombre().trim();
        row.correo = AuthService.normalizar(input.correo());
        row.estado = input.estado();
        if (input.contrasena() != null || id == null) {
            row.contrasenaHash = auth.hash(input.contrasena());
            row.intentosLogin = 0;
            row.bloqueoHasta = null;
        }
        if (id == null) db.insert(row);
        if (revoke) auth.revoke(id);
        db.flush();
        db.refresh(row);
        return user(row);
    }

    private Rol role(Perfil perfil) {
        return db.one(Rol.class, "from Rol where nombre = ?1 and estado = ?2", perfil.name(), Estado.ACTIVO)
                .orElseThrow(() -> Failure.invalid("Rol inválido"));
    }

    public List<PacienteOut> patients(String search, Integer actorMedico) {
        String term = "%" + search.trim().toLowerCase(java.util.Locale.ROOT) + "%";
        String jpql = """
                from Paciente p where (lower(concat(p.nombres,' ',p.apellidos)) like ?1 or p.documento like ?1)
                  and (?2 is null or exists (select 1 from Cita c, Medico m where c.idPaciente = p.idPaciente
                    and c.idMedico = m.idMedico and m.idUsuario = ?2 and c.estado <> ?3))
                order by p.apellidos, p.nombres
                """;
        return db.list(Paciente.class, jpql, term, actorMedico, EstadoCita.CANCELADA).stream().map(Views::out).toList();
    }

    public PacienteOut patient(int id, Integer actorMedico) {
        permitPatient(id, actorMedico);
        return out(db.get(Paciente.class, id));
    }

    void permitPatient(int id, Integer actorMedico) {
        if (actorMedico != null && db.count("""
                select count(c) from Cita c, Medico m where c.idPaciente = ?1 and c.idMedico = m.idMedico
                  and m.idUsuario = ?2 and c.estado <> ?3
                """, id, actorMedico, EstadoCita.CANCELADA) == 0)
            throw Failure.denied("El paciente no tiene una cita vigente o histórica asignada a tu cuenta");
    }

    @Transactional
    public PacienteOut savePatient(Integer id, PacienteIn input) {
        var row = id == null ? new Paciente() : db.lock(Paciente.class, id);
        row.documento = input.documento().trim();
        row.nombres = input.nombres().trim();
        row.apellidos = input.apellidos().trim();
        row.fechaNacimiento = input.fechaNacimiento();
        row.sexo = input.sexo();
        row.telefono = input.telefono();
        row.correo = input.correo();
        row.direccion = input.direccion();
        row.estado = input.estado();
        if (id == null) db.insert(row);
        db.flush();
        return out(row);
    }

    public List<EspecialidadOut> specialties() {
        return db.list(Especialidad.class, "from Especialidad order by nombre").stream().map(Views::out).toList();
    }

    @Transactional
    public EspecialidadOut saveSpecialty(Integer id, EspecialidadIn input) {
        var row = id == null ? new Especialidad() : db.lock(Especialidad.class, id);
        if (id != null && input.estado() == Estado.INACTIVO &&
                db.count("select count(m) from Medico m where m.idEspecialidad = ?1 and m.estado = ?2", id, Estado.ACTIVO) > 0)
            throw Failure.conflict("Reasigna los médicos activos antes de inactivar la especialidad");
        row.nombre = input.nombre().trim();
        row.descripcion = input.descripcion();
        row.estado = input.estado();
        if (id == null) db.insert(row);
        db.flush();
        return out(row);
    }

    public List<MedicoOut> doctors(String search) {
        String term = "%" + search.trim().toLowerCase(java.util.Locale.ROOT) + "%";
        return db.list(MedicoOut.class, """
                select new co.clinicavida.Views$MedicoOut(m.idMedico,u.idUsuario,u.nombre,u.correo,m.documento,
                    e.idEspecialidad,e.nombre,m.numeroRegistro,m.telefono,m.estado)
                from Medico m, Usuario u, Especialidad e
                where m.idUsuario = u.idUsuario and m.idEspecialidad = e.idEspecialidad
                    and (lower(u.nombre) like ?1 or lower(e.nombre) like ?1 or m.documento like ?1)
                order by u.nombre
                """, term);
    }

    @Transactional
    public MedicoOut saveDoctor(Integer id, MedicoIn input) {
        var account = db.lock(Usuario.class, input.idUsuario());
        if (!db.get(Rol.class, account.idRol).nombre.equals(Perfil.MEDICO.name()))
            throw Failure.invalid("Selecciona una cuenta con rol Médico");
        if (input.estado() == Estado.ACTIVO && account.estado != Estado.ACTIVO)
            throw Failure.conflict("Activa la cuenta del médico para habilitar su agenda");
        var specialty = db.lock(Especialidad.class, input.idEspecialidad());
        if (input.estado() == Estado.ACTIVO && specialty.estado != Estado.ACTIVO)
            throw Failure.conflict("La especialidad seleccionada está inactiva");
        var row = id == null ? new Medico() : db.lock(Medico.class, id);
        if (id != null && !row.idUsuario.equals(account.idUsuario))
            throw Failure.conflict("El perfil médico conserva su cuenta para preservar los accesos y el historial");
        row.idUsuario = account.idUsuario;
        row.idEspecialidad = specialty.idEspecialidad;
        row.documento = input.documento().trim();
        row.numeroRegistro = input.numeroRegistro().trim();
        row.estado = input.estado();
        row.telefono = input.telefono();
        if (id == null) db.insert(row);
        db.flush();
        return new MedicoOut(row.idMedico, row.idUsuario, account.nombre, account.correo, row.documento,
                row.idEspecialidad, specialty.nombre, row.numeroRegistro, row.telefono, row.estado);
    }

    public List<DisponibilidadOut> availability(Integer doctor) {
        return db.list(Disponibilidad.class, """
                from Disponibilidad d where (?1 is null or d.idMedico = ?1) order by d.idMedico, d.diaSemana, d.horaInicio
                """, doctor).stream().map(Views::out).toList();
    }

    @Transactional
    public DisponibilidadOut saveAvailability(Integer id, DisponibilidadIn input) {
        if (!input.horaInicio().isBefore(input.horaFin())) throw Failure.invalid("El inicio debe ser anterior al fin");
        db.get(Medico.class, input.idMedico());
        var row = id == null ? new Disponibilidad() : db.lock(Disponibilidad.class, id);
        row.idMedico = input.idMedico();
        row.diaSemana = input.diaSemana();
        row.horaInicio = input.horaInicio();
        row.horaFin = input.horaFin();
        row.estado = input.estado();
        if (id == null) db.insert(row);
        db.flush();
        return out(row);
    }
}
