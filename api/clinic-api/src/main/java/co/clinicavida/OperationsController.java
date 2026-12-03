package co.clinicavida;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import static co.clinicavida.AuthController.*;
import static co.clinicavida.CatalogController.*;
import static co.clinicavida.Domain.Perfil;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "jwt")
class OperationsController {
    private final OperationsService service;

    OperationsController(OperationsService service) { this.service = service; }

    @GetMapping("/panel")
    OperationsService.Panel panel(@AuthenticationPrincipal Jwt jwt) {
        return service.dashboard(Perfil.valueOf(jwt.getClaimAsString("rol")), actor(jwt));
    }

    @GetMapping("/reportes/resumen") @PreAuthorize(ADM)
    OperationsService.Resumen report(@RequestParam(required = false) LocalDate desde, @RequestParam(required = false) LocalDate hasta) {
        return service.report(desde, hasta);
    }

    @GetMapping("/reportes") @PreAuthorize(ADM)
    List<ReporteOut> reports() { return service.reportHistory(); }

    @PostMapping(value = "/reportes/csv", produces = "text/csv") @PreAuthorize(ADM)
    ResponseEntity<String> export(@RequestParam(required = false) LocalDate desde, @RequestParam(required = false) LocalDate hasta,
                                  @AuthenticationPrincipal Jwt jwt) {
        var report = service.registerReport(desde, hasta, actor(jwt));
        var csv = "desde,hasta,programadas,en_atencion,atendidas,canceladas,facturas,pagos_registrados\r\n"
                + String.join(",", report.desde().toString(), report.hasta().toString(), String.valueOf(report.programadas()),
                String.valueOf(report.enAtencion()), String.valueOf(report.atendidas()), String.valueOf(report.canceladas()),
                String.valueOf(report.facturas()), report.pagosRegistrados().toPlainString()) + "\r\n";
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=resumen-clinica.csv").body(csv);
    }

    @GetMapping("/configuracion") @PreAuthorize(ADM)
    List<ConfiguracionOut> config() { return service.config(); }

    @PutMapping("/configuracion") @PreAuthorize(ADM)
    List<ConfiguracionOut> updateConfig(@Valid @RequestBody ConfigIn input) { return service.saveConfig(input); }

    @GetMapping("/notificaciones")
    List<NotificacionOut> notifications(@AuthenticationPrincipal Jwt jwt) { return service.notifications(actor(jwt)); }

    @PostMapping("/notificaciones") @PreAuthorize(ADM) @ResponseStatus(HttpStatus.CREATED)
    NotificacionOut notify(@Valid @RequestBody AvisoIn input) { return service.notify(input); }

    @PostMapping("/notificaciones/{id}/leer")
    NotificacionOut read(@PathVariable int id, @AuthenticationPrincipal Jwt jwt) { return service.read(id, actor(jwt)); }
}
