package co.clinicavida;

import jakarta.persistence.PersistenceException;
import org.springframework.dao.DataAccessException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.sql.SQLException;

class Failure extends RuntimeException {
    final HttpStatus status;

    Failure(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    static Failure missing(String message) { return new Failure(HttpStatus.NOT_FOUND, message); }
    static Failure conflict(String message) { return new Failure(HttpStatus.CONFLICT, message); }
    static Failure invalid(String message) { return new Failure(HttpStatus.BAD_REQUEST, message); }
    static Failure denied(String message) { return new Failure(HttpStatus.FORBIDDEN, message); }
    static Failure login() { return new Failure(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos"); }
}

@RestControllerAdvice
class Errors {
    record ErrorBody(String mensaje) { }

    @ExceptionHandler(Failure.class)
    ResponseEntity<ErrorBody> failure(Failure failure) {
        return ResponseEntity.status(failure.status).body(new ErrorBody(failure.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorBody> validation(MethodArgumentNotValidException exception) {
        var field = exception.getBindingResult().getFieldError();
        return failure(Failure.invalid(field == null ? "Revisa los datos ingresados"
                : field.getField() + ": " + field.getDefaultMessage()));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class,
            org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class})
    ResponseEntity<ErrorBody> invalidFormat() {
        return failure(Failure.invalid("Formato o valor inválido. Revisa los campos ingresados."));
    }

    @ExceptionHandler({DataAccessException.class, PersistenceException.class})
    ResponseEntity<ErrorBody> database(RuntimeException exception) {
        for (Throwable current = exception; current != null; current = current.getCause()) {
            if (current instanceof SQLException error) {
                if ("45000".equals(error.getSQLState())) return failure(Failure.conflict(error.getMessage()));
                if (error.getErrorCode() == 1062) return failure(Failure.conflict("Ya existe un registro con esos datos"));
                if (error.getErrorCode() == 1451 || error.getErrorCode() == 1452)
                    return failure(Failure.conflict("La operación requiere referencias válidas"));
                if (error.getErrorCode() == 3819) return failure(Failure.invalid("Los valores no cumplen las reglas del registro"));
                if (error.getErrorCode() == 1205 || error.getErrorCode() == 1213)
                    return failure(Failure.conflict("Hubo otra operación simultánea. Vuelve a intentarlo."));
            }
        }
        org.slf4j.LoggerFactory.getLogger(Errors.class).error("Error no manejado de persistencia de tipo {}", exception.getClass().getSimpleName());
        return failure(new Failure(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo completar la operación"));
    }
}
