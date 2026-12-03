package co.clinicavida;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "jwt")
class CatalogController {
    static final String ADM = "hasRole('ADMINISTRADOR')";
    static final String ADMINISTRATIVO = "hasAnyRole('ADMINISTRADOR','RECEPCIONISTA')";
    static final String MEDICO = "hasRole('MEDICO')";
    private final CatalogService service;

    CatalogController(CatalogService service) { this.service = service; }

    @GetMapping("/roles") @PreAuthorize(ADM)
    List<RolOut> roles() { return service.roles(); }

    @GetMapping("/usuarios") @PreAuthorize(ADM)
    List<UsuarioOut> users() { return service.users(); }

    @GetMapping("/usuarios/{id}") @PreAuthorize(ADM)
    UsuarioOut user(@PathVariable int id) { return service.user(id); }

    @PostMapping("/usuarios") @PreAuthorize(ADM) @ResponseStatus(HttpStatus.CREATED)
    UsuarioOut createUser(@Valid @RequestBody UsuarioIn input, @AuthenticationPrincipal Jwt jwt) {
        return service.saveUser(null, input, AuthController.actor(jwt));
    }

    @PutMapping("/usuarios/{id}") @PreAuthorize(ADM)
    UsuarioOut updateUser(@PathVariable int id, @Valid @RequestBody UsuarioIn input, @AuthenticationPrincipal Jwt jwt) {
        return service.saveUser(id, input, AuthController.actor(jwt));
    }

    @GetMapping("/pacientes")
    List<PacienteOut> patients(@RequestParam(defaultValue = "") String q, @AuthenticationPrincipal Jwt jwt) {
        return service.patients(q, AuthController.medico(jwt) ? AuthController.actor(jwt) : null);
    }

    @GetMapping("/pacientes/{id}")
    PacienteOut patient(@PathVariable int id, @AuthenticationPrincipal Jwt jwt) {
        return service.patient(id, AuthController.medico(jwt) ? AuthController.actor(jwt) : null);
    }

    @PostMapping("/pacientes") @PreAuthorize(ADMINISTRATIVO) @ResponseStatus(HttpStatus.CREATED)
    PacienteOut createPatient(@Valid @RequestBody PacienteIn input) { return service.savePatient(null, input); }

    @PutMapping("/pacientes/{id}") @PreAuthorize(ADMINISTRATIVO)
    PacienteOut updatePatient(@PathVariable int id, @Valid @RequestBody PacienteIn input) { return service.savePatient(id, input); }

    @GetMapping("/especialidades") @PreAuthorize(ADMINISTRATIVO)
    List<EspecialidadOut> specialties() { return service.specialties(); }

    @PostMapping("/especialidades") @PreAuthorize(ADM) @ResponseStatus(HttpStatus.CREATED)
    EspecialidadOut createSpecialty(@Valid @RequestBody EspecialidadIn input) { return service.saveSpecialty(null, input); }

    @PutMapping("/especialidades/{id}") @PreAuthorize(ADM)
    EspecialidadOut updateSpecialty(@PathVariable int id, @Valid @RequestBody EspecialidadIn input) { return service.saveSpecialty(id, input); }

    @GetMapping("/medicos") @PreAuthorize(ADMINISTRATIVO)
    List<MedicoOut> doctors(@RequestParam(defaultValue = "") String q) { return service.doctors(q); }

    @PostMapping("/medicos") @PreAuthorize(ADM) @ResponseStatus(HttpStatus.CREATED)
    MedicoOut createDoctor(@Valid @RequestBody MedicoIn input) { return service.saveDoctor(null, input); }

    @PutMapping("/medicos/{id}") @PreAuthorize(ADM)
    MedicoOut updateDoctor(@PathVariable int id, @Valid @RequestBody MedicoIn input) { return service.saveDoctor(id, input); }

    @GetMapping("/disponibilidades") @PreAuthorize(ADMINISTRATIVO)
    List<DisponibilidadOut> availability(@RequestParam(required = false) Integer medico) { return service.availability(medico); }

    @PostMapping("/disponibilidades") @PreAuthorize(ADM) @ResponseStatus(HttpStatus.CREATED)
    DisponibilidadOut createAvailability(@Valid @RequestBody DisponibilidadIn input) { return service.saveAvailability(null, input); }

    @PutMapping("/disponibilidades/{id}") @PreAuthorize(ADM)
    DisponibilidadOut updateAvailability(@PathVariable int id, @Valid @RequestBody DisponibilidadIn input) { return service.saveAvailability(id, input); }
}
