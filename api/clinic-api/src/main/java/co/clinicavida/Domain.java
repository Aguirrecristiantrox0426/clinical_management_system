package co.clinicavida;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;

final class Domain {
    private Domain() { }

    public enum Perfil { ADMINISTRADOR, RECEPCIONISTA, MEDICO }
    public enum Estado { ACTIVO, INACTIVO }
    public enum EstadoCita { PROGRAMADA, EN_ATENCION, ATENDIDA, CANCELADA }
    public enum EstadoFactura { BORRADOR, EMITIDA, ANULADA }
    public enum Dia { LUNES, MARTES, MIERCOLES, JUEVES, VIERNES, SABADO, DOMINGO }
    public enum Operacion { PROGRAMACION, REPROGRAMACION, CANCELACION, INICIO_ATENCION, ATENCION_FINALIZADA }
    public enum TipoComprobante { FACTURA, PAGO }
    public enum EstadoAviso { PENDIENTE, ENVIADA, LEIDA }
    public enum EstadoReporte { GENERADO, CANCELADO }

    @Entity(name = "Rol")
    @Table(name = "roles")
    public static class Rol {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_rol") Integer idRol;
        String nombre;
        String descripcion;
        @Enumerated(EnumType.STRING) Estado estado;
    }

    @Entity(name = "Usuario")
    @Table(name = "usuarios")
    public static class Usuario {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_usuario") Integer idUsuario;
        @Column(name = "id_rol") Integer idRol;
        String nombre;
        String correo;
        @Column(name = "contrasena_hash") String contrasenaHash;
        @Enumerated(EnumType.STRING) Estado estado;
        @Column(name = "fecha_creacion", insertable = false, updatable = false) LocalDateTime fechaCreacion;
        @Column(name = "intentos_login") Integer intentosLogin;
        @Column(name = "bloqueo_hasta") LocalDateTime bloqueoHasta;
    }

    @Entity(name = "Paciente")
    @Table(name = "pacientes")
    public static class Paciente {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_paciente") Integer idPaciente;
        String documento;
        String nombres;
        String apellidos;
        @Column(name = "fecha_nacimiento") LocalDate fechaNacimiento;
        String sexo;
        String telefono;
        String correo;
        String direccion;
        @Enumerated(EnumType.STRING) Estado estado;
    }

    @Entity(name = "Especialidad")
    @Table(name = "especialidades")
    public static class Especialidad {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_especialidad") Integer idEspecialidad;
        String nombre;
        String descripcion;
        @Enumerated(EnumType.STRING) Estado estado;
    }

    @Entity(name = "Medico")
    @Table(name = "medicos")
    public static class Medico {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_medico") Integer idMedico;
        @Column(name = "id_usuario") Integer idUsuario;
        String documento;
        @Column(name = "id_especialidad") Integer idEspecialidad;
        @Column(name = "numero_registro") String numeroRegistro;
        String telefono;
        @Enumerated(EnumType.STRING) Estado estado;
    }

    @Entity(name = "Disponibilidad")
    @Table(name = "disponibilidades")
    public static class Disponibilidad {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_disponibilidad") Integer idDisponibilidad;
        @Column(name = "id_medico") Integer idMedico;
        @Enumerated(EnumType.STRING) @Column(name = "dia_semana") Dia diaSemana;
        @Column(name = "hora_inicio") LocalTime horaInicio;
        @Column(name = "hora_fin") LocalTime horaFin;
        @Enumerated(EnumType.STRING) Estado estado;
    }

    @Entity(name = "Cita")
    @Table(name = "citas")
    public static class Cita {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_cita") Integer idCita;
        @Column(name = "id_paciente") Integer idPaciente;
        @Column(name = "id_medico") Integer idMedico;
        LocalDate fecha;
        LocalTime hora;
        @Column(name = "hora_fin") LocalTime horaFin;
        @Enumerated(EnumType.STRING) EstadoCita estado;
        @Column(name = "motivo_consulta") String motivoConsulta;
        String observaciones;
        @Column(name = "fecha_creacion", insertable = false, updatable = false) LocalDateTime fechaCreacion;
        @Column(name = "actualizado_por") Integer actualizadoPor;
    }

    @Entity(name = "Cambio")
    @Table(name = "historiales_citas")
    public static class Cambio {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_historial") Integer idHistorial;
        @Column(name = "id_cita") Integer idCita;
        @Column(name = "id_usuario") Integer idUsuario;
        @Enumerated(EnumType.STRING) Operacion operacion;
        @Column(name = "fecha_cambio", insertable = false, updatable = false) LocalDateTime fechaCambio;
        @Column(name = "estado_anterior") String estadoAnterior;
        @Column(name = "estado_nuevo") String estadoNuevo;
        @Column(name = "id_medico_anterior") Integer idMedicoAnterior;
        @Column(name = "id_medico_nuevo") Integer idMedicoNuevo;
        @Column(name = "fecha_anterior") LocalDate fechaAnterior;
        @Column(name = "fecha_nueva") LocalDate fechaNueva;
        @Column(name = "hora_anterior") LocalTime horaAnterior;
        @Column(name = "hora_nueva") LocalTime horaNueva;
        @Column(name = "hora_fin_anterior") LocalTime horaFinAnterior;
        @Column(name = "hora_fin_nueva") LocalTime horaFinNueva;
        String motivo;
    }

    @Entity(name = "Historia")
    @Table(name = "historias_clinicas")
    public static class Historia {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_historia") Integer idHistoria;
        @Column(name = "id_paciente") Integer idPaciente;
        @Column(name = "fecha_apertura", insertable = false, updatable = false) LocalDateTime fechaApertura;
    }

    @Entity(name = "Atencion")
    @Table(name = "atenciones")
    public static class Atencion {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_atencion") Integer idAtencion;
        @Column(name = "id_cita") Integer idCita;
        @Column(name = "id_medico") Integer idMedico;
        @Column(name = "id_historia") Integer idHistoria;
        @Column(name = "fecha_atencion", insertable = false, updatable = false) LocalDateTime fechaAtencion;
        @Column(name = "motivo_consulta") String motivoConsulta;
        @Column(name = "observaciones", columnDefinition = "TEXT") String observaciones;
        @Column(name = "resultado", columnDefinition = "TEXT") String resultado;
        String diagnostico;
        @Column(name = "tratamiento", columnDefinition = "TEXT") String tratamiento;
    }

    @Entity(name = "Factura")
    @Table(name = "facturas")
    public static class Factura {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_factura") Integer idFactura;
        @Column(name = "id_paciente") Integer idPaciente;
        String numero;
        @Column(name = "fecha", insertable = false, updatable = false) LocalDateTime fecha;
        @Column(name = "subtotal", insertable = false, updatable = false) BigDecimal subtotal;
        BigDecimal impuestos;
        @Column(name = "total", insertable = false, updatable = false) BigDecimal total;
        @Enumerated(EnumType.STRING) EstadoFactura estado;
        @Column(name = "fecha_anulacion", insertable = false, updatable = false) LocalDateTime fechaAnulacion;
    }

    @Entity(name = "Detalle")
    @Table(name = "detalle_factura")
    public static class Detalle {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_detalle") Integer idDetalle;
        @Column(name = "id_factura") Integer idFactura;
        String concepto;
        Integer cantidad;
        @Column(name = "valor_unitario") BigDecimal valorUnitario;
        @Column(name = "subtotal", insertable = false, updatable = false) BigDecimal subtotal;
    }

    @Entity(name = "Pago")
    @Table(name = "pagos")
    public static class Pago {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_pago") Integer idPago;
        @Column(name = "id_factura") Integer idFactura;
        @Column(name = "fecha", insertable = false, updatable = false) LocalDateTime fecha;
        BigDecimal valor;
        @Column(name = "metodo_pago") String metodoPago;
    }

    @Entity(name = "Comprobante")
    @Table(name = "comprobantes")
    public static class Comprobante {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_comprobante") Integer idComprobante;
        @Column(name = "id_factura") Integer idFactura;
        @Column(name = "id_pago") Integer idPago;
        String numero;
        @Column(name = "fecha", insertable = false, updatable = false) LocalDateTime fecha;
        @Enumerated(EnumType.STRING) TipoComprobante tipo;
    }

    @Entity(name = "Notificacion")
    @Table(name = "notificaciones")
    public static class Notificacion {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_notificacion") Integer idNotificacion;
        @Column(name = "id_usuario") Integer idUsuario;
        String tipo;
        String mensaje;
        @Column(name = "fecha_envio", insertable = false, updatable = false) LocalDateTime fechaEnvio;
        @Enumerated(EnumType.STRING) EstadoAviso estado;
    }

    @Entity(name = "Reporte")
    @Table(name = "reportes")
    public static class Reporte {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_reporte") Integer idReporte;
        @Column(name = "id_usuario") Integer idUsuario;
        String tipo;
        @Column(name = "fecha_generacion", insertable = false, updatable = false) LocalDateTime fechaGeneracion;
        String formato;
        @Enumerated(EnumType.STRING) EstadoReporte estado;
    }

    @Entity(name = "Sesion")
    @Table(name = "sesiones")
    public static class Sesion {
        @Id @Column(name = "id", columnDefinition = "CHAR(36)") String id;
        @Column(name = "id_usuario") Integer idUsuario;
        LocalDateTime expira;
    }

    @Entity(name = "Restablecimiento")
    @Table(name = "restablecimientos")
    public static class Restablecimiento {
        @Id @Column(name = "huella", columnDefinition = "CHAR(64)") String huella;
        @Column(name = "id_usuario") Integer idUsuario;
        LocalDateTime expira;
    }

    @Entity(name = "Configuracion")
    @Table(name = "configuraciones")
    public static class Configuracion {
        @Id String clave;
        String valor;
    }
}
