ALTER TABLE citas ADD COLUMN actualizado_por INT,
    ADD CONSTRAINT fk_citas_actor FOREIGN KEY (actualizado_por) REFERENCES usuarios(id_usuario);
ALTER TABLE usuarios ADD COLUMN intentos_login INT NOT NULL DEFAULT 0, ADD COLUMN bloqueo_hasta DATETIME;

DELIMITER $$
DROP PROCEDURE proteger_disponibilidad$$
CREATE PROCEDURE proteger_disponibilidad(
    IN p_id INT, IN p_medico INT, IN p_dia VARCHAR(15), IN p_inicio TIME, IN p_fin TIME,
    IN p_nuevo_medico INT, IN p_nuevo_dia VARCHAR(15), IN p_nuevo_inicio TIME, IN p_nuevo_fin TIME
)
BEGIN
    DECLARE medico INT;
    DECLARE afectadas INT;
    SELECT id_medico INTO medico FROM medicos WHERE id_medico = p_medico FOR UPDATE;
    SELECT COUNT(*) INTO afectadas
    FROM citas AS c
    WHERE c.id_medico = p_medico AND c.fecha >= CURRENT_DATE
      AND c.estado IN ('PROGRAMADA','EN_ATENCION')
      AND ELT(WEEKDAY(c.fecha) + 1, 'LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO') = p_dia
      AND c.hora >= p_inicio AND c.hora_fin <= p_fin
      AND (p_nuevo_medico IS NULL OR p_nuevo_medico <> p_medico OR p_nuevo_dia <> p_dia
           OR c.hora < p_nuevo_inicio OR c.hora_fin > p_nuevo_fin)
      AND NOT EXISTS (
          SELECT 1 FROM disponibilidades AS d
          WHERE d.id_medico = p_medico AND d.dia_semana = p_dia AND d.estado = 'ACTIVO'
            AND d.id_disponibilidad <> p_id AND d.hora_inicio <= c.hora AND d.hora_fin >= c.hora_fin
          FOR SHARE
      )
    FOR SHARE;
    IF afectadas > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La disponibilidad dejaría citas activas sin cobertura';
    END IF;
END$$

CREATE TRIGGER citas_transicion_bu BEFORE UPDATE ON citas FOR EACH ROW
BEGIN
    IF (OLD.estado <> NEW.estado AND NOT (
         (OLD.estado = 'PROGRAMADA' AND NEW.estado IN ('EN_ATENCION','CANCELADA'))
         OR (OLD.estado = 'EN_ATENCION' AND NEW.estado = 'ATENDIDA')))
       OR (NEW.id_paciente <> OLD.id_paciente)
       OR (OLD.estado <> 'PROGRAMADA' AND (NEW.id_medico, NEW.fecha, NEW.hora, NEW.hora_fin)
           <> (OLD.id_medico, OLD.fecha, OLD.hora, OLD.hora_fin)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Operación incompatible con el estado de la cita';
    END IF;
END$$

DROP TRIGGER citas_bd$$
CREATE TRIGGER citas_bd BEFORE DELETE ON citas FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Las citas se conservan para consulta histórica'$$

CREATE TRIGGER citas_historial_ai AFTER INSERT ON citas FOR EACH ROW
BEGIN
    INSERT INTO historiales_citas
        (id_cita,id_usuario,operacion,estado_nuevo,id_medico_nuevo,fecha_nueva,hora_nueva,hora_fin_nueva,motivo)
    VALUES (NEW.id_cita,NEW.actualizado_por,'PROGRAMACION',NEW.estado,NEW.id_medico,NEW.fecha,NEW.hora,NEW.hora_fin,NEW.motivo_consulta);
END$$

CREATE TRIGGER citas_historial_au AFTER UPDATE ON citas FOR EACH ROW
BEGIN
    IF OLD.estado <> NEW.estado OR (OLD.id_medico,OLD.fecha,OLD.hora,OLD.hora_fin)
          <> (NEW.id_medico,NEW.fecha,NEW.hora,NEW.hora_fin) THEN
        INSERT INTO historiales_citas
            (id_cita,id_usuario,operacion,estado_anterior,estado_nuevo,id_medico_anterior,id_medico_nuevo,
             fecha_anterior,fecha_nueva,hora_anterior,hora_nueva,hora_fin_anterior,hora_fin_nueva,motivo)
        VALUES (NEW.id_cita,NEW.actualizado_por,
            CASE WHEN NEW.estado = 'CANCELADA' THEN 'CANCELACION'
                 WHEN NEW.estado = 'EN_ATENCION' THEN 'INICIO_ATENCION'
                 WHEN NEW.estado = 'ATENDIDA' THEN 'ATENCION_FINALIZADA'
                 ELSE 'REPROGRAMACION' END,OLD.estado,NEW.estado,OLD.id_medico,NEW.id_medico,
            OLD.fecha,NEW.fecha,OLD.hora,NEW.hora,OLD.hora_fin,NEW.hora_fin,NEW.observaciones);
    END IF;
END$$

CREATE TRIGGER atenciones_historia_bi BEFORE INSERT ON atenciones FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM citas c JOIN historias_clinicas h ON h.id_paciente = c.id_paciente
                   WHERE c.id_cita = NEW.id_cita AND h.id_historia = NEW.id_historia) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La historia clínica debe corresponder al paciente de la cita';
    END IF;
END$$

CREATE TRIGGER historiales_citas_bu BEFORE UPDATE ON historiales_citas FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El historial de citas es inmutable'$$
CREATE TRIGGER historiales_citas_bd BEFORE DELETE ON historiales_citas FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El historial de citas es inmutable'$$
DELIMITER ;
