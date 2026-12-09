package co.clinicavida;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;

@Service
class AuthService {
    record Identidad(int id, String nombre, String correo, Perfil rol) { }
    record Acceso(String token, Identidad usuario) { }

    private final Store db;
    private final UserRepository users;
    private final PasswordEncoder password;
    private final JwtEncoder jwt;
    private final ObjectProvider<JavaMailSender> mail;
    private final SecureRandom random = new SecureRandom();
    private final String publicUrl;
    private final String mailFrom;
    private final String dummyHash;

    AuthService(Store db, UserRepository users, PasswordEncoder password, JwtEncoder jwt, ObjectProvider<JavaMailSender> mail,
                @Value("${clinic.public-url}") String publicUrl, @Value("${clinic.mail-from}") String mailFrom) {
        this.db = db;
        this.users = users;
        this.password = password;
        this.jwt = jwt;
        this.mail = mail;
        this.publicUrl = publicUrl.replaceFirst("/+$", "");
        this.mailFrom = mailFrom;
        this.dummyHash = password.encode(UUID.randomUUID().toString());
    }

    @Transactional(noRollbackFor = Failure.class)
    public Acceso login(Login input) {
        if (input.contrasena().getBytes(StandardCharsets.UTF_8).length > 72) throw Failure.login();
        var candidate = users.lockByCorreo(normalizar(input.correo()));
        var now = LocalDateTime.now(ZoneOffset.UTC);
        var user = candidate.orElse(null);
        if (user == null || user.estado != Estado.ACTIVO) {
            password.matches(input.contrasena(), dummyHash);
            throw Failure.login();
        }
        if (user.bloqueoHasta != null && user.bloqueoHasta.isAfter(now)) throw Failure.login();
        if (user.bloqueoHasta != null) {
            user.bloqueoHasta = null;
            user.intentosLogin = 0;
        }
        if (!password.matches(input.contrasena(), user.contrasenaHash)) {
            user.intentosLogin++;
            if (user.intentosLogin >= 6) user.bloqueoHasta = now.plusMinutes(10);
            throw Failure.login();
        }
        var role = db.get(Rol.class, user.idRol);
        if (role.estado != Estado.ACTIVO) throw Failure.login();
        user.intentosLogin = 0;
        var session = new Sesion();
        session.id = UUID.randomUUID().toString();
        session.idUsuario = user.idUsuario;
        session.expira = now.plusMinutes(45);
        db.insert(session);
        var claims = JwtClaimsSet.builder().id(session.id).issuer(SecurityConfig.ISSUER)
                .subject(user.idUsuario.toString()).claim("rol", role.nombre)
                .issuedAt(now.toInstant(ZoneOffset.UTC)).expiresAt(session.expira.toInstant(ZoneOffset.UTC)).build();
        var encoded = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims));
        return new Acceso(encoded.getTokenValue(), identidad(user, role));
    }

    @Transactional(readOnly = true)
    public Identidad me(int id) {
        var user = db.get(Usuario.class, id);
        return identidad(user, db.get(Rol.class, user.idRol));
    }

    @Transactional
    public void logout(String id) { db.execute("delete from Sesion where id = ?1", id); }

    @Transactional
    public void forgot(Forgot input) {
        var sender = mail.getIfAvailable();
        if (sender == null) throw new Failure(HttpStatus.SERVICE_UNAVAILABLE, "El servicio de correo no está configurado. Contacta al administrador.");
        var candidate = users.lockByCorreo(normalizar(input.correo()));
        if (candidate.isEmpty() || candidate.get().estado != Estado.ACTIVO) return;
        var user = candidate.get();
        var now = LocalDateTime.now(ZoneOffset.UTC);
        if (db.count("select count(r) from Restablecimiento r where r.idUsuario = ?1 and r.expira > ?2",
                user.idUsuario, now.plusMinutes(14)) > 0) return;
        db.execute("delete from Restablecimiento where idUsuario = ?1", user.idUsuario);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        var token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        var reset = new Restablecimiento();
        reset.huella = digest(token);
        reset.idUsuario = user.idUsuario;
        reset.expira = now.plusMinutes(15);
        db.insert(reset);

        var message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(user.correo);
        message.setSubject("Clínica Vida | Recuperar contraseña");
        message.setText("Este enlace vence en 15 minutos y se puede usar una sola vez.\n\n"
                + publicUrl + "/restablecer#token=" + token);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() {
                try {
                    sender.send(message);
                } catch (org.springframework.mail.MailException exception) {
                    org.slf4j.LoggerFactory.getLogger(AuthService.class).warn("No se pudo entregar un correo de recuperación");
                }
            }
        });
    }

    @Transactional
    public void reset(Reset input) {
        var now = LocalDateTime.now(ZoneOffset.UTC);
        var fingerprint = digest(input.token());
        var candidate = db.one(Restablecimiento.class, "from Restablecimiento where huella = ?1 and expira > ?2", fingerprint, now)
                .orElseThrow(() -> Failure.invalid("El enlace venció o ya fue utilizado"));
        var user = db.lock(Usuario.class, candidate.idUsuario);
        if (user.estado != Estado.ACTIVO ||
                db.execute("delete from Restablecimiento where huella = ?1 and expira > ?2", fingerprint, now) != 1)
            throw Failure.invalid("El enlace venció o ya fue utilizado");
        user.contrasenaHash = hash(input.contrasena());
        user.intentosLogin = 0;
        user.bloqueoHasta = null;
        revoke(user.idUsuario);
    }

    void revoke(int id) {
        db.execute("delete from Sesion where idUsuario = ?1", id);
        db.execute("delete from Restablecimiento where idUsuario = ?1", id);
    }

    String hash(String raw) {
        if (raw == null || raw.isBlank() || raw.length() < 12 || raw.getBytes(StandardCharsets.UTF_8).length > 72)
            throw Failure.invalid("La contraseña requiere al menos 12 caracteres y un máximo de 72 bytes");
        return password.encode(raw);
    }

    @Transactional
    public void bootstrap(String email, String secret) {
        if (email.isBlank() || secret.isBlank()) return;
        var role = db.one(Rol.class, "from Rol where nombre = ?1", Perfil.ADMINISTRADOR.name()).orElseThrow();
        db.lock(Rol.class, role.idRol);
        if (db.count("select count(u) from Usuario u where u.idRol = ?1", role.idRol) > 0) return;
        var user = new Usuario();
        user.nombre = "Administración";
        user.correo = normalizar(email);
        user.contrasenaHash = hash(secret);
        user.idRol = role.idRol;
        user.estado = Estado.ACTIVO;
        user.intentosLogin = 0;
        users.save(user);
    }

    static String normalizar(String email) { return email.trim().toLowerCase(Locale.ROOT); }

    private static Identidad identidad(Usuario user, Rol role) {
        return new Identidad(user.idUsuario, user.nombre, user.correo, Perfil.valueOf(role.nombre));
    }

    private static String digest(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }
}

@org.springframework.context.annotation.Configuration
class BootstrapConfig {
    @Bean
    ApplicationRunner bootstrap(AuthService auth, @Value("${clinic.bootstrap-email}") String email,
                                @Value("${clinic.bootstrap-password}") String secret) {
        return args -> auth.bootstrap(email, secret);
    }
}
