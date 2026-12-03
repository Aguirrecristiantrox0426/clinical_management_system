package co.clinicavida;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import static co.clinicavida.Domain.*;

@Service
class SessionCheck {
    private final Store db;

    SessionCheck(Store db) { this.db = db; }

    @Transactional(readOnly = true)
    public boolean valid(Jwt jwt) {
        if (jwt.getId() == null || jwt.getSubject() == null || jwt.getClaimAsString("rol") == null) return false;
        int id;
        try {
            id = Integer.parseInt(jwt.getSubject());
        } catch (NumberFormatException exception) {
            return false;
        }
        return db.count("""
                select count(s) from Sesion s, Usuario u, Rol r
                where s.id = ?1 and u.idUsuario = ?2 and s.idUsuario = u.idUsuario and u.idRol = r.idRol
                  and s.expira > ?3 and u.estado = ?4 and r.estado = ?4 and r.nombre = ?5
                """, jwt.getId(), id, LocalDateTime.now(ZoneOffset.UTC), Estado.ACTIVO,
                jwt.getClaimAsString("rol")) == 1;
    }
}
