-- Fase 4 - Sistema de Gestión de Clínica
-- MySQL 8.0.16 o posterior. Ejecutar sobre una base de datos vacía.
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS clinical_management_system
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE clinical_management_system;

CREATE TABLE roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    estado ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO'
) ENGINE=InnoDB;

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_rol INT NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(120) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    estado ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_roles FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
) ENGINE=InnoDB;

CREATE TABLE pacientes (
    id_paciente INT AUTO_INCREMENT PRIMARY KEY,
    documento VARCHAR(30) NOT NULL UNIQUE,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    fecha_nacimiento DATE,
    sexo VARCHAR(20),
    telefono VARCHAR(30),
    correo VARCHAR(120),
    direccion VARCHAR(150),
    estado ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO'
) ENGINE=InnoDB;

CREATE TABLE medicos (
    id_medico INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    documento VARCHAR(30) NOT NULL UNIQUE,
    especialidad VARCHAR(100) NOT NULL,
    numero_registro VARCHAR(50) NOT NULL UNIQUE,
    estado ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',
    CONSTRAINT fk_medicos_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE disponibilidades (
    id_disponibilidad INT AUTO_INCREMENT PRIMARY KEY,
    id_medico INT NOT NULL,
    dia_semana ENUM('LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO') NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',
    CONSTRAINT chk_horario CHECK (hora_inicio >= '00:00:00' AND hora_inicio < hora_fin AND hora_fin <= '24:00:00'),
    CONSTRAINT uq_disponibilidad_horario UNIQUE (id_medico, dia_semana, hora_inicio, hora_fin),
    CONSTRAINT fk_disponibilidad_medicos FOREIGN KEY (id_medico) REFERENCES medicos(id_medico)
) ENGINE=InnoDB;

CREATE TABLE citas (
    id_cita INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_medico INT NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado ENUM('PROGRAMADA','REPROGRAMADA','EN_ATENCION','ATENDIDA','CANCELADA') NOT NULL DEFAULT 'PROGRAMADA',
    motivo_consulta VARCHAR(200),
    observaciones VARCHAR(250),
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_cita_horario CHECK (hora >= '00:00:00' AND hora < hora_fin AND hora_fin <= '24:00:00'),
    CONSTRAINT uq_cita_medico UNIQUE (id_cita, id_medico),
    INDEX ix_citas_agenda (id_medico, fecha, hora),
    CONSTRAINT fk_citas_pacientes FOREIGN KEY (id_paciente) REFERENCES pacientes(id_paciente),
    CONSTRAINT fk_citas_medicos FOREIGN KEY (id_medico) REFERENCES medicos(id_medico)
) ENGINE=InnoDB;

CREATE TABLE atenciones (
    id_atencion INT AUTO_INCREMENT PRIMARY KEY,
    id_cita INT NOT NULL UNIQUE,
    id_medico INT NOT NULL,
    fecha_atencion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    motivo_consulta VARCHAR(200) NOT NULL,
    observaciones TEXT,
    resultado TEXT,
    CONSTRAINT fk_atenciones_cita_medico FOREIGN KEY (id_cita, id_medico) REFERENCES citas(id_cita, id_medico)
) ENGINE=InnoDB;

CREATE TABLE notificaciones (
    id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    mensaje VARCHAR(255) NOT NULL,
    fecha_envio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('PENDIENTE','ENVIADA','LEIDA') NOT NULL DEFAULT 'PENDIENTE',
    CONSTRAINT fk_notificaciones_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE reportes (
    id_reporte INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    tipo VARCHAR(80) NOT NULL,
    fecha_generacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    formato VARCHAR(20) NOT NULL,
    estado ENUM('GENERADO','CANCELADO') NOT NULL DEFAULT 'GENERADO',
    CONSTRAINT fk_reportes_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE facturas (
    id_factura INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    numero VARCHAR(40) NOT NULL UNIQUE,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    impuestos DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    total DECIMAL(15,2) GENERATED ALWAYS AS (subtotal + impuestos) STORED NOT NULL,
    estado ENUM('BORRADOR','EMITIDA','ANULADA') NOT NULL DEFAULT 'BORRADOR',
    fecha_anulacion DATETIME,
    CONSTRAINT chk_factura_montos CHECK (subtotal >= 0 AND impuestos >= 0),
    CONSTRAINT fk_facturas_pacientes FOREIGN KEY (id_paciente) REFERENCES pacientes(id_paciente),
    INDEX ix_facturas_paciente_fecha (id_paciente, fecha)
) ENGINE=InnoDB;

CREATE TABLE detalle_factura (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_factura INT NOT NULL,
    concepto VARCHAR(200) NOT NULL,
    cantidad INT NOT NULL,
    valor_unitario DECIMAL(14,2) NOT NULL,
    subtotal DECIMAL(14,2) GENERATED ALWAYS AS (cantidad * valor_unitario) STORED NOT NULL,
    CONSTRAINT chk_detalle_valores CHECK (cantidad > 0 AND valor_unitario >= 0 AND CHAR_LENGTH(TRIM(concepto)) > 0),
    CONSTRAINT fk_detalle_facturas FOREIGN KEY (id_factura) REFERENCES facturas(id_factura)
) ENGINE=InnoDB;

CREATE TABLE pagos (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_factura INT NOT NULL,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valor DECIMAL(15,2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL,
    CONSTRAINT chk_pago_valores CHECK (valor > 0 AND CHAR_LENGTH(TRIM(metodo_pago)) > 0),
    CONSTRAINT uq_pago_factura UNIQUE (id_pago, id_factura),
    CONSTRAINT fk_pagos_facturas FOREIGN KEY (id_factura) REFERENCES facturas(id_factura)
) ENGINE=InnoDB;

CREATE TABLE comprobantes (
    id_comprobante INT AUTO_INCREMENT PRIMARY KEY,
    id_factura INT NOT NULL,
    id_pago INT UNIQUE,
    numero VARCHAR(40) NOT NULL UNIQUE,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tipo ENUM('FACTURA','PAGO') NOT NULL,
    CONSTRAINT chk_comprobante_tipo CHECK (
        (tipo = 'FACTURA' AND id_pago IS NULL) OR (tipo = 'PAGO' AND id_pago IS NOT NULL)
    ),
    CONSTRAINT fk_comprobantes_facturas FOREIGN KEY (id_factura) REFERENCES facturas(id_factura),
    CONSTRAINT fk_comprobantes_pago_factura FOREIGN KEY (id_pago, id_factura) REFERENCES pagos(id_pago, id_factura)
) ENGINE=InnoDB;

DELIMITER $$

CREATE PROCEDURE validar_cita(
    IN p_cita INT, IN p_medico INT, IN p_fecha DATE, IN p_hora TIME, IN p_hora_fin TIME
)
BEGIN
    DECLARE medico INT DEFAULT NULL;
    DECLARE coincidencias INT;

    -- Serializa las reservas del mismo médico. FOR SHARE lee el estado vigente.
    SELECT id_medico INTO medico FROM medicos WHERE id_medico = p_medico FOR UPDATE;
    IF medico IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El médico de la cita no existe';
    END IF;

    SELECT COUNT(*) INTO coincidencias
    FROM disponibilidades
    WHERE id_medico = p_medico AND estado = 'ACTIVO'
      AND dia_semana = ELT(WEEKDAY(p_fecha) + 1, 'LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO')
      AND hora_inicio <= p_hora AND hora_fin >= p_hora_fin
    FOR SHARE;
    IF coincidencias = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La cita está fuera de la disponibilidad del médico';
    END IF;

    SELECT COUNT(*) INTO coincidencias
    FROM citas
    WHERE id_medico = p_medico AND fecha = p_fecha AND estado <> 'CANCELADA'
      AND (p_cita IS NULL OR id_cita <> p_cita)
      AND hora < p_hora_fin AND hora_fin > p_hora
    FOR SHARE;
    IF coincidencias > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El horario se cruza con otra cita del médico';
    END IF;
END$$

CREATE TRIGGER citas_bi BEFORE INSERT ON citas FOR EACH ROW
BEGIN
    IF NEW.estado <> 'CANCELADA' THEN
        CALL validar_cita(NULL, NEW.id_medico, NEW.fecha, NEW.hora, NEW.hora_fin);
    END IF;
END$$

CREATE TRIGGER citas_bu BEFORE UPDATE ON citas FOR EACH ROW
BEGIN
    DECLARE atendida INT;

    IF OLD.estado = 'CANCELADA' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La cita cancelada se conserva como historial';
    END IF;

    IF (NEW.id_paciente, NEW.id_medico, NEW.fecha, NEW.hora, NEW.hora_fin)
        <> (OLD.id_paciente, OLD.id_medico, OLD.fecha, OLD.hora, OLD.hora_fin) THEN
        SELECT COUNT(*) INTO atendida FROM atenciones WHERE id_cita = OLD.id_cita FOR SHARE;
        IF atendida > 0 THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede reasignar una cita con atención registrada';
        END IF;
        IF NEW.estado <> 'CANCELADA' THEN
            CALL validar_cita(OLD.id_cita, NEW.id_medico, NEW.fecha, NEW.hora, NEW.hora_fin);
        END IF;
    END IF;
END$$

CREATE TRIGGER citas_bd BEFORE DELETE ON citas FOR EACH ROW
BEGIN
    IF OLD.estado = 'CANCELADA' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La cita cancelada se conserva como historial';
    END IF;
END$$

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
      AND c.estado IN ('PROGRAMADA','REPROGRAMADA','EN_ATENCION')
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

CREATE TRIGGER disponibilidades_bu BEFORE UPDATE ON disponibilidades FOR EACH ROW
BEGIN
    IF OLD.estado = 'ACTIVO' THEN
        CALL proteger_disponibilidad(OLD.id_disponibilidad, OLD.id_medico, OLD.dia_semana,
            OLD.hora_inicio, OLD.hora_fin, IF(NEW.estado = 'ACTIVO', NEW.id_medico, NULL),
            NEW.dia_semana, NEW.hora_inicio, NEW.hora_fin);
    END IF;
END$$

CREATE TRIGGER disponibilidades_bd BEFORE DELETE ON disponibilidades FOR EACH ROW
BEGIN
    IF OLD.estado = 'ACTIVO' THEN
        CALL proteger_disponibilidad(OLD.id_disponibilidad, OLD.id_medico, OLD.dia_semana,
            OLD.hora_inicio, OLD.hora_fin, NULL, NULL, NULL, NULL);
    END IF;
END$$

CREATE TRIGGER facturas_bi BEFORE INSERT ON facturas FOR EACH ROW
BEGIN
    IF NEW.estado <> 'BORRADOR' OR NEW.fecha_anulacion IS NOT NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La factura debe crearse como borrador';
    END IF;
END$$

CREATE TRIGGER facturas_bu BEFORE UPDATE ON facturas FOR EACH ROW
BEGIN
    DECLARE detalle_total DECIMAL(24,2);

    IF OLD.estado <> 'BORRADOR' THEN
        IF OLD.estado <> 'EMITIDA' OR NEW.estado <> 'ANULADA'
           OR (NEW.id_factura, NEW.id_paciente, NEW.numero, NEW.fecha, NEW.subtotal, NEW.impuestos)
           <> (OLD.id_factura, OLD.id_paciente, OLD.numero, OLD.fecha, OLD.subtotal, OLD.impuestos)
           OR BINARY NEW.numero <> BINARY OLD.numero THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La factura emitida o anulada conserva sus datos';
        END IF;
        SET NEW.fecha_anulacion = CURRENT_TIMESTAMP;
    ELSEIF NEW.estado = 'EMITIDA' THEN
        SELECT SUM(subtotal) INTO detalle_total FROM detalle_factura WHERE id_factura = OLD.id_factura FOR SHARE;
        IF detalle_total IS NULL THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La factura debe tener al menos un detalle para emitirse';
        END IF;
        SET NEW.subtotal = detalle_total;
        SET NEW.fecha_anulacion = NULL;
    ELSEIF NEW.estado <> 'BORRADOR' OR NEW.fecha_anulacion IS NOT NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Solo se puede anular una factura emitida';
    END IF;
END$$

CREATE TRIGGER facturas_bd BEFORE DELETE ON facturas FOR EACH ROW
BEGIN
    IF OLD.estado <> 'BORRADOR' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Las facturas emitidas y anuladas se conservan';
    END IF;
END$$

CREATE PROCEDURE validar_detalle(IN p_factura INT)
BEGIN
    DECLARE estado_factura VARCHAR(10) DEFAULT NULL;
    SELECT estado INTO estado_factura FROM facturas WHERE id_factura = p_factura FOR UPDATE;
    IF estado_factura IS NULL OR estado_factura <> 'BORRADOR' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los detalles requieren una factura en borrador';
    END IF;
END$$

CREATE TRIGGER detalle_factura_bi BEFORE INSERT ON detalle_factura FOR EACH ROW
    CALL validar_detalle(NEW.id_factura)$$

CREATE TRIGGER detalle_factura_bu BEFORE UPDATE ON detalle_factura FOR EACH ROW
BEGIN
    IF NEW.id_factura <> OLD.id_factura THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El detalle no puede cambiar de factura';
    END IF;
    CALL validar_detalle(OLD.id_factura);
END$$

CREATE TRIGGER detalle_factura_bd BEFORE DELETE ON detalle_factura FOR EACH ROW
    CALL validar_detalle(OLD.id_factura)$$

CREATE TRIGGER pagos_bi BEFORE INSERT ON pagos FOR EACH ROW
BEGIN
    DECLARE estado_factura VARCHAR(10) DEFAULT NULL;
    DECLARE total_factura DECIMAL(15,2);
    DECLARE pagado DECIMAL(15,2);

    -- El bloqueo de la factura serializa abonos, emisión y anulación.
    SELECT estado, total INTO estado_factura, total_factura
    FROM facturas WHERE id_factura = NEW.id_factura FOR UPDATE;
    IF estado_factura IS NULL OR estado_factura <> 'EMITIDA' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El pago requiere una factura emitida y vigente';
    END IF;

    SELECT COALESCE(SUM(valor), 0.00) INTO pagado FROM pagos WHERE id_factura = NEW.id_factura FOR SHARE;
    IF NEW.valor > total_factura - pagado THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El valor del pago supera el saldo pendiente';
    END IF;
END$$

CREATE TRIGGER pagos_bu BEFORE UPDATE ON pagos FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los pagos registrados se conservan como historial'$$

CREATE TRIGGER pagos_bd BEFORE DELETE ON pagos FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los pagos registrados se conservan como historial'$$

CREATE TRIGGER comprobantes_bi BEFORE INSERT ON comprobantes FOR EACH ROW
BEGIN
    DECLARE estado_factura VARCHAR(10) DEFAULT NULL;
    SELECT estado INTO estado_factura FROM facturas WHERE id_factura = NEW.id_factura FOR SHARE;
    IF estado_factura IS NULL OR estado_factura <> 'EMITIDA' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El comprobante requiere una factura emitida y vigente';
    END IF;
END$$

CREATE TRIGGER comprobantes_bu BEFORE UPDATE ON comprobantes FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los comprobantes se conservan como historial'$$

CREATE TRIGGER comprobantes_bd BEFORE DELETE ON comprobantes FOR EACH ROW
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Los comprobantes se conservan como historial'$$

DELIMITER ;

-- Datos ficticios. Las cuentas de ejemplo quedan inactivas.
START TRANSACTION;

INSERT INTO roles (nombre, descripcion) VALUES
('RECEPCIONISTA', 'Gestion administrativa de pacientes y citas'),
('MEDICO', 'Consulta y registro de atenciones medicas'),
('ADMINISTRADOR', 'Gestion de usuarios, roles, medicos y reportes');

INSERT INTO usuarios (id_rol, nombre, correo, contrasena_hash, estado) VALUES
(1, 'Laura Gomez', 'laura.gomez@clinica.test', '$2a$12$JIKOPAlC.dFSgoj6KI6xF.zyTxhZKesr7BU1T/xbhGYQej1xF7CBq', 'INACTIVO'),
(2, 'Carlos Perez', 'carlos.perez@clinica.test', '$2a$12$wGWeRTMaMOFyGkjnexcnyOMXWTby8L2wPcZzZzFRThud6UQHyZLjm', 'INACTIVO'),
(3, 'Ana Torres', 'ana.torres@clinica.test', '$2a$12$9kylBvjMCq5P/ll/5BsQfuDwkQ/cge/vuNAkpsft/UPIstLUSdnPq', 'INACTIVO');

INSERT INTO pacientes (documento, nombres, apellidos, fecha_nacimiento, sexo, telefono, correo, direccion) VALUES
('1001001001', 'Maria', 'Rodriguez', '1995-04-18', 'F', '3000000001', 'maria.rodriguez@correo.test', 'Neiva'),
('1001001002', 'Juan', 'Martinez', '1988-09-02', 'M', '3000000002', 'juan.martinez@correo.test', 'Neiva');

INSERT INTO medicos (id_usuario, documento, especialidad, numero_registro) VALUES
(2, '1001002001', 'Medicina general', 'RM-0001');

INSERT INTO disponibilidades (id_medico, dia_semana, hora_inicio, hora_fin) VALUES
(1, 'MARTES', '08:00:00', '12:00:00'),
(1, 'MIERCOLES', '14:00:00', '18:00:00');

INSERT INTO citas (id_paciente, id_medico, fecha, hora, hora_fin, estado, motivo_consulta) VALUES
(1, 1, '2026-10-20', '08:30:00', '09:00:00', 'ATENDIDA', 'Consulta general'),
(2, 1, '2026-10-21', '14:30:00', '15:00:00', 'PROGRAMADA', 'Control medico');

INSERT INTO atenciones (id_cita, id_medico, motivo_consulta, observaciones, resultado) VALUES
(1, 1, 'Consulta general', 'Paciente estable.', 'Continuar seguimiento medico.');

INSERT INTO notificaciones (id_usuario, tipo, mensaje, estado) VALUES
(1, 'CITA', 'La cita del paciente fue programada.', 'ENVIADA');

INSERT INTO reportes (id_usuario, tipo, formato) VALUES
(3, 'Citas programadas', 'PDF');

INSERT INTO facturas (id_paciente, numero) VALUES (1, 'FAC-0001');
INSERT INTO detalle_factura (id_factura, concepto, cantidad, valor_unitario) VALUES
(1, 'Consulta general', 1, 80000.00),
(1, 'Control médico', 1, 20000.00);
UPDATE facturas SET estado = 'EMITIDA' WHERE id_factura = 1;

INSERT INTO pagos (id_factura, valor, metodo_pago) VALUES
(1, 40000.00, 'EFECTIVO'),
(1, 35000.00, 'CONSIGNACION');
INSERT INTO comprobantes (id_factura, id_pago, numero, tipo) VALUES
(1, NULL, 'COMP-0001', 'FACTURA'),
(1, 1, 'COMP-0002', 'PAGO'),
(1, 2, 'COMP-0003', 'PAGO');

COMMIT;
