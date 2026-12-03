package co.clinicavida;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Component
class ExpirationJob {
    private final Store db;

    ExpirationJob(Store db) { this.db = db; }

    @Scheduled(fixedDelay = 3_600_000, initialDelay = 3_600_000)
    @Transactional
    public void purge() {
        var now = LocalDateTime.now(ZoneOffset.UTC);
        db.execute("delete from Sesion where expira <= ?1", now);
        db.execute("delete from Restablecimiento where expira <= ?1", now);
    }
}
