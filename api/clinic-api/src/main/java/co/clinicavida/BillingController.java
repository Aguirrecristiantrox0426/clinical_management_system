package co.clinicavida;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import static co.clinicavida.CatalogController.*;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@RestController
@RequestMapping("/api/facturas")
@PreAuthorize(ADMINISTRATIVO)
@SecurityRequirement(name = "jwt")
class BillingController {
    private final BillingService service;

    BillingController(BillingService service) { this.service = service; }

    @GetMapping
    List<FacturaOut> list() { return service.invoices(); }

    @GetMapping("/{id}")
    FacturaDetalle detail(@PathVariable int id) { return service.invoice(id); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    FacturaDetalle create(@Valid @RequestBody FacturaIn input) { return service.save(null, input); }

    @PutMapping("/{id}")
    FacturaDetalle update(@PathVariable int id, @Valid @RequestBody FacturaIn input) { return service.save(id, input); }

    @PostMapping("/{id}/emitir")
    FacturaDetalle issue(@PathVariable int id) { return service.issue(id); }

    @PostMapping("/{id}/anular") @PreAuthorize(ADM)
    FacturaDetalle annul(@PathVariable int id) { return service.annul(id); }

    @PostMapping("/{id}/pagos") @ResponseStatus(HttpStatus.CREATED)
    FacturaDetalle pay(@PathVariable int id, @Valid @RequestBody PagoIn input) { return service.pay(id, input); }
}
