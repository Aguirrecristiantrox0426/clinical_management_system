CREATE TABLE especialidades (
    id_especialidad INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(200),
    estado ENUM('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO'
) ENGINE=InnoDB;

INSERT INTO especialidades (nombre, descripcion) VALUES
('Medicina general', 'Atención médica general');
INSERT INTO especialidades (nombre)
SELECT DISTINCT especialidad FROM medicos WHERE especialidad <> 'Medicina general';
ALTER TABLE medicos ADD COLUMN id_especialidad INT, ADD COLUMN telefono VARCHAR(30);
UPDATE medicos m JOIN especialidades e ON e.nombre = m.especialidad SET m.id_especialidad = e.id_especialidad;
ALTER TABLE medicos MODIFY COLUMN id_especialidad INT NOT NULL,
    ADD CONSTRAINT fk_medicos_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidades(id_especialidad),
    DROP COLUMN especialidad;

CREATE TABLE historiales_citas (
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    id_cita INT NOT NULL,
    id_usuario INT,
    operacion ENUM('PROGRAMACION','REPROGRAMACION','CANCELACION','INICIO_ATENCION','ATENCION_FINALIZADA') NOT NULL,
    fecha_cambio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado_anterior VARCHAR(20),
    estado_nuevo VARCHAR(20) NOT NULL,
    id_medico_anterior INT,
    id_medico_nuevo INT NOT NULL,
    fecha_anterior DATE,
    fecha_nueva DATE NOT NULL,
    hora_anterior TIME,
    hora_nueva TIME NOT NULL,
    hora_fin_anterior TIME,
    hora_fin_nueva TIME NOT NULL,
    motivo VARCHAR(250),
    CONSTRAINT fk_historiales_citas FOREIGN KEY (id_cita) REFERENCES citas(id_cita),
    CONSTRAINT fk_historiales_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    CONSTRAINT fk_historiales_medico_anterior FOREIGN KEY (id_medico_anterior) REFERENCES medicos(id_medico),
    CONSTRAINT fk_historiales_medico_nuevo FOREIGN KEY (id_medico_nuevo) REFERENCES medicos(id_medico),
    INDEX ix_historiales_cita_fecha (id_cita, fecha_cambio)
) ENGINE=InnoDB;
INSERT INTO historiales_citas
    (id_cita, operacion, estado_nuevo, id_medico_nuevo, fecha_nueva, hora_nueva, hora_fin_nueva, motivo)
SELECT id_cita, 'REPROGRAMACION', 'PROGRAMADA', id_medico, fecha, hora, hora_fin,
       'Estado previo migrado. El horario anterior no estaba registrado.'
FROM citas WHERE estado = 'REPROGRAMADA';
UPDATE citas SET estado = 'PROGRAMADA' WHERE estado = 'REPROGRAMADA';
ALTER TABLE citas MODIFY estado ENUM('PROGRAMADA','EN_ATENCION','ATENDIDA','CANCELADA') NOT NULL DEFAULT 'PROGRAMADA';

CREATE TABLE historias_clinicas (
    id_historia INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL UNIQUE,
    fecha_apertura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_historias_pacientes FOREIGN KEY (id_paciente) REFERENCES pacientes(id_paciente)
) ENGINE=InnoDB;
INSERT INTO historias_clinicas (id_paciente)
SELECT DISTINCT c.id_paciente FROM citas c JOIN atenciones a ON a.id_cita = c.id_cita;
ALTER TABLE atenciones ADD COLUMN id_historia INT, ADD COLUMN diagnostico VARCHAR(250), ADD COLUMN tratamiento TEXT,
    ADD CONSTRAINT fk_atenciones_historias FOREIGN KEY (id_historia) REFERENCES historias_clinicas(id_historia);
UPDATE atenciones a JOIN citas c ON c.id_cita = a.id_cita JOIN historias_clinicas h ON h.id_paciente = c.id_paciente
SET a.id_historia = h.id_historia;
ALTER TABLE atenciones MODIFY id_historia INT NOT NULL;

CREATE TABLE sesiones (
    id CHAR(36) PRIMARY KEY,
    id_usuario INT NOT NULL,
    expira DATETIME NOT NULL,
    CONSTRAINT fk_sesiones_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    INDEX ix_sesiones_expira (expira)
) ENGINE=InnoDB;
CREATE TABLE restablecimientos (
    huella CHAR(64) PRIMARY KEY,
    id_usuario INT NOT NULL,
    expira DATETIME NOT NULL,
    CONSTRAINT fk_restablecimientos_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    INDEX ix_restablecimientos_expira (expira)
) ENGINE=InnoDB;
CREATE TABLE configuraciones (
    clave VARCHAR(50) PRIMARY KEY,
    valor VARCHAR(250) NOT NULL
) ENGINE=InnoDB;
INSERT INTO configuraciones (clave, valor) VALUES ('nombre_clinica', 'Clínica Vida'), ('telefono_clinica', '');
