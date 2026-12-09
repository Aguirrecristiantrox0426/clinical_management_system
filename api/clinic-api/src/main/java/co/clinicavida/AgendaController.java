package co.clinicavida;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import static co.clinicavida.AuthController.*;
import static co.clinicavida.CatalogController.*;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "jwt")
class AgendaController {
    private final AgendaService service;

    AgendaController(AgendaService service) { this.service = service; }

    @GetMapping("/citas")
    List<CitaOut> list(@AuthenticationPrincipal Jwt jwt, @RequestParam(required = false) LocalDate fecha,
                       @RequestParam(required = false) EstadoCita estado) {
        return service.list(medico(jwt) ? actor(jwt) : null, fecha, estado);
    }

    @GetMapping("/citas/{id}")
    CitaOut get(@PathVariable int id, @AuthenticationPrincipal Jwt jwt) {
        return service.get(id, medico(jwt) ? actor(jwt) : null);
    }

    @GetMapping("/citas/{id}/historial")
    List<CambioOut> history(@PathVariable int id, @AuthenticationPrincipal Jwt jwt) {
        return service.history(id, medico(jwt) ? actor(jwt) : null);
    }

    @PostMapping("/citas") @PreAuthorize(ADMINISTRATIVO) @ResponseStatus(HttpStatus.CREATED)
    CitaOut create(@Valid @RequestBody CitaIn input, @AuthenticationPrincipal Jwt jwt) { return service.create(input, actor(jwt)); }

    @PostMapping("/citas/{id}/reprogramar") @PreAuthorize(ADMINISTRATIVO)
    CitaOut reschedule(@PathVariable int id, @Valid @RequestBody Reprogramacion input, @AuthenticationPrincipal Jwt jwt) {
        return service.reschedule(id, input, actor(jwt));
    }

    @PostMapping("/citas/{id}/cancelar") @PreAuthorize(ADMINISTRATIVO)
    CitaOut cancel(@PathVariable int id, @Valid @RequestBody Motivo input, @AuthenticationPrincipal Jwt jwt) {
        return service.cancel(id, input, actor(jwt));
    }

    @PostMapping("/citas/{id}/iniciar-atencion") @PreAuthorize(MEDICO)
    CitaOut start(@PathVariable int id, @AuthenticationPrincipal Jwt jwt) { return service.start(id, actor(jwt)); }

    @PostMapping("/citas/{id}/atencion") @PreAuthorize(MEDICO) @ResponseStatus(HttpStatus.CREATED)
    AtencionOut complete(@PathVariable int id, @Valid @RequestBody AtencionIn input, @AuthenticationPrincipal Jwt jwt) {
        return service.complete(id, input, actor(jwt));
    }

    @GetMapping("/historias-clinicas/{paciente}") @PreAuthorize(MEDICO)
    HistoriaOut historyFile(@PathVariable int paciente, @AuthenticationPrincipal Jwt jwt) {
        return service.medicalHistory(paciente, actor(jwt));
    }

    @PostMapping("/historias-clinicas/{paciente}") @PreAuthorize(MEDICO) @ResponseStatus(HttpStatus.CREATED)
    HistoriaOut openHistoryFile(@PathVariable int paciente, @AuthenticationPrincipal Jwt jwt) {
        return service.createHistory(paciente, actor(jwt));
    }
}
