package co.clinicavida;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;

import java.time.*;
import java.util.Optional;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class RulesTest {
    @Test
    void unaCitaCanceladaNoSePuedeReprogramar() {
        var db = mock(Store.class);
        var row = new Cita();
        row.estado = EstadoCita.CANCELADA;
        when(db.lock(Cita.class, 12)).thenReturn(row);
        var service = new AgendaService(db, mock(CatalogService.class), "America/Bogota");
        assertThatThrownBy(() -> service.reschedule(12, new Reprogramacion(1, LocalDate.now().plusDays(1),
                LocalTime.of(9,0), LocalTime.of(9,30), "Control"), 3))
                .isInstanceOf(Failure.class).hasMessageContaining("PROGRAMADA");
        verify(db).lock(Cita.class, 12);
        verifyNoMoreInteractions(db);
    }

    @Test
    void elJwtSinIdentidadSeRechazaSinConsultarMySql() {
        var db = mock(Store.class);
        var jwt = Jwt.withTokenValue("test").header("alg", "HS256").claim("rol", "MEDICO").build();
        assertThat(new SessionCheck(db).valid(jwt)).isFalse();
        verifyNoInteractions(db);
    }

    @Test
    void unaFacturaAnuladaRechazaOtroPago() {
        var db = mock(Store.class);
        var row = new Factura();
        row.estado = EstadoFactura.ANULADA;
        when(db.lock(Factura.class, 8)).thenReturn(row);
        assertThatThrownBy(() -> new BillingService(db).pay(8, null))
                .isInstanceOf(Failure.class).hasMessageContaining("EMITIDA");
        verify(db).lock(Factura.class, 8);
        verifyNoMoreInteractions(db);
    }

    @Test
    @SuppressWarnings("unchecked")
    void registraElIntentoInvalidoParaBloquearLaCuenta() {
        var users = mock(UserRepository.class);
        var encoder = mock(PasswordEncoder.class);
        var candidate = new Usuario();
        candidate.estado = Estado.ACTIVO;
        candidate.contrasenaHash = "test";
        candidate.intentosLogin = 5;
        when(users.lockByCorreo("cuenta@example.test")).thenReturn(Optional.of(candidate));
        var service = new AuthService(mock(Store.class), users, encoder, mock(JwtEncoder.class),
                (ObjectProvider<JavaMailSender>) mock(ObjectProvider.class), "http://localhost:8086", "qa@example.test");

        assertThatThrownBy(() -> service.login(new Login("CUENTA@example.test", "incorrecta")))
                .isInstanceOf(Failure.class);
        assertThat(candidate.intentosLogin).isEqualTo(6);
        assertThat(candidate.bloqueoHasta).isAfter(LocalDateTime.now(ZoneOffset.UTC));
    }
}
