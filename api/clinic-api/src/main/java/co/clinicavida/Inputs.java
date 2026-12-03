package co.clinicavida;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import static co.clinicavida.Domain.*;

final class Inputs {
    private Inputs() { }

    record Login(@NotBlank @Email @Size(max = 120) String correo, @NotBlank @Size(max = 100) String contrasena) { }
    record Forgot(@NotBlank @Email @Size(max = 120) String correo) { }
    record Reset(@NotBlank @Size(max = 110) String token, @NotBlank @Size(min = 12, max = 72) String contrasena) { }
    record UsuarioIn(@NotBlank @Size(max = 120) String nombre, @NotBlank @Email @Size(max = 120) String correo,
                     @NotNull Perfil rol, @NotNull Estado estado, @Size(min = 12, max = 72) String contrasena) { }
    record PacienteIn(@NotBlank @Size(max = 30) String documento, @NotBlank @Size(max = 80) String nombres,
                      @NotBlank @Size(max = 80) String apellidos, @PastOrPresent LocalDate fechaNacimiento,
                      @Size(max = 20) String sexo, @Size(max = 30) String telefono, @Email @Size(max = 120) String correo,
                      @Size(max = 150) String direccion, @NotNull Estado estado) { }
    record EspecialidadIn(@NotBlank @Size(max = 100) String nombre, @Size(max = 200) String descripcion, @NotNull Estado estado) { }
    record MedicoIn(@NotNull @Positive Integer idUsuario, @NotNull @Positive Integer idEspecialidad, @NotBlank @Size(max = 30) String documento,
                    @NotBlank @Size(max = 50) String numeroRegistro, @Size(max = 30) String telefono, @NotNull Estado estado) { }
    record DisponibilidadIn(@NotNull @Positive Integer idMedico, @NotNull Dia diaSemana,
                            @NotNull LocalTime horaInicio, @NotNull LocalTime horaFin, @NotNull Estado estado) { }
    record CitaIn(@NotNull @Positive Integer idPaciente, @NotNull @Positive Integer idMedico, @NotNull LocalDate fecha,
                  @NotNull LocalTime hora, @NotNull LocalTime horaFin, @NotBlank @Size(max = 200) String motivoConsulta) { }
    record Reprogramacion(@NotNull @Positive Integer idMedico, @NotNull LocalDate fecha, @NotNull LocalTime hora,
                          @NotNull LocalTime horaFin, @NotBlank @Size(max = 250) String motivo) { }
    record Motivo(@NotBlank @Size(max = 250) String motivo) { }
    record AtencionIn(@NotBlank @Size(max = 250) String diagnostico, @NotBlank @Size(max = 8000) String tratamiento,
                      @Size(max = 8000) String observaciones, @Size(max = 8000) String resultado) { }
    record DetalleIn(@NotBlank @Size(max = 200) String concepto, @NotNull @Min(1) @Max(1000000) Integer cantidad,
                     @NotNull @DecimalMin("0") @Digits(integer = 12, fraction = 2) BigDecimal valorUnitario) { }
    record FacturaIn(@NotNull @Positive Integer idPaciente, @NotBlank @Size(max = 40) String numero,
                     @NotNull @DecimalMin("0") @Digits(integer = 12, fraction = 2) BigDecimal impuestos,
                     @NotEmpty @Size(max = 100) List<@NotNull @Valid DetalleIn> detalles) { }
    record PagoIn(@NotNull @DecimalMin("0.01") @Digits(integer = 13, fraction = 2) BigDecimal valor,
                  @NotBlank @Size(max = 50) String metodoPago) { }
    record ConfigIn(@NotBlank @Size(max = 120) String nombreClinica, @NotNull @Size(max = 30) String telefonoClinica) { }
    record AvisoIn(@NotNull @Positive Integer idUsuario, @NotBlank @Size(max = 50) String tipo,
                   @NotBlank @Size(max = 255) String mensaje) { }
}
