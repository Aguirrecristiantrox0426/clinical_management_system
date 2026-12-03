package co.clinicavida;

import co.clinicavida.Domain.Usuario;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

interface UserRepository extends JpaRepository<Usuario, Integer> {
    Optional<Usuario> findByCorreo(String correo);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("from Usuario u where u.correo = :correo")
    Optional<Usuario> lockByCorreo(@Param("correo") String correo);
}
