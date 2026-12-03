package co.clinicavida;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static co.clinicavida.Inputs.*;

@RestController
@RequestMapping("/api/auth")
class AuthController {
    private final AuthService auth;

    AuthController(AuthService auth) { this.auth = auth; }

    @PostMapping("/login")
    AuthService.Acceso login(@Valid @RequestBody Login input) { return auth.login(input); }

    @GetMapping("/yo")
    AuthService.Identidad me(@AuthenticationPrincipal Jwt token) { return auth.me(actor(token)); }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@AuthenticationPrincipal Jwt token) { auth.logout(token.getId()); }

    @PostMapping("/recuperar")
    @ResponseStatus(HttpStatus.ACCEPTED)
    void forgot(@Valid @RequestBody Forgot input) { auth.forgot(input); }

    @PostMapping("/restablecer")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reset(@Valid @RequestBody Reset input) { auth.reset(input); }

    static int actor(Jwt token) { return Integer.parseInt(token.getSubject()); }
    static boolean medico(Jwt token) { return "MEDICO".equals(token.getClaimAsString("rol")); }
}
