-- Ejecutar con mysql o MySQL Workbench después de Fase4_script.sql, en una base de pruebas.
-- Las pruebas usan los datos ficticios de instalación y revierten sus cambios.
SET NAMES utf8mb4;
USE clinical_management_system;

DROP PROCEDURE IF EXISTS qa_fase4;
DROP PROCEDURE IF EXISTS qa_esperar_error;
DROP PROCEDURE IF EXISTS qa_verificar;

DELIMITER $$

CREATE PROCEDURE qa_verificar(IN p_caso VARCHAR(200), IN p_correcto BOOLEAN)
BEGIN
    DECLARE mensaje VARCHAR(128);
    IF NOT (p_correcto <=> TRUE) THEN
        SET mensaje = CONCAT('Falló: ', LEFT(p_caso, 120));
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = mensaje;
    END IF;
    SELECT p_caso AS prueba, 'OK' AS resultado;
END$$

CREATE PROCEDURE qa_esperar_error(
    IN p_caso VARCHAR(200), IN p_sql TEXT, IN p_errno INT, IN p_mensaje VARCHAR(128)
)
BEGIN
    DECLARE codigo INT DEFAULT 0;
    DECLARE mensaje TEXT DEFAULT '';

    SET @qa_sentencia = p_sql;
    PREPARE qa_sentencia FROM @qa_sentencia;
    BEGIN
        DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
            GET DIAGNOSTICS CONDITION 1 codigo = MYSQL_ERRNO, mensaje = MESSAGE_TEXT;
        EXECUTE qa_sentencia;
    END;
    DEALLOCATE PREPARE qa_sentencia;
    CALL qa_verificar(p_caso, codigo = p_errno AND (p_mensaje IS NULL OR mensaje = p_mensaje));
END$$

CREATE PROCEDURE qa_fase4()
BEGIN
    DECLARE nueva_cita INT;
    DECLARE otra_factura INT;
    DECLARE medico_2 INT;
    DECLARE dia_agenda DATE;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    CALL qa_verificar('Creación de las 13 tablas InnoDB', (SELECT COUNT(*) = 13
        FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND ENGINE = 'InnoDB'));
    CALL qa_verificar('Tres roles y tres hashes bcrypt distintos',
        (SELECT COUNT(*) = 3 FROM roles) AND (SELECT COUNT(DISTINCT contrasena_hash) = 3 FROM usuarios
            WHERE estado = 'INACTIVO' AND contrasena_hash REGEXP '^[$]2[aby][$]12[$][./A-Za-z0-9]{53}$'));

    CALL qa_esperar_error('Paciente con documento duplicado',
        'INSERT INTO pacientes(documento,nombres,apellidos) VALUES (''1001001001'',''Prueba'',''Duplicado'')', 1062, NULL);
    CALL qa_esperar_error('Médico con documento duplicado',
        'INSERT INTO medicos(id_usuario,documento,especialidad,numero_registro) VALUES (1,''1001002001'',''Prueba'',''RM-QA'')', 1062, NULL);
    CALL qa_esperar_error('Usuario con rol inexistente', 'UPDATE usuarios SET id_rol = -1 WHERE id_usuario = 1', 1452, NULL);
    CALL qa_esperar_error('Factura con paciente inexistente',
        'INSERT INTO facturas(id_paciente,numero) VALUES (-1,''FAC-QA'')', 1452, NULL);

    -- El próximo martes, incluido hoy si corresponde, mantiene reproducible la prueba de disponibilidad futura.
    SET dia_agenda = CURRENT_DATE + INTERVAL MOD(8 - WEEKDAY(CURRENT_DATE), 7) DAY;
    SET @qa_fecha = dia_agenda;
    CALL qa_esperar_error('Cita con paciente inexistente',
        'INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin) VALUES (-1,1,@qa_fecha,''08:00'',''08:30'')', 1452, NULL);
    CALL qa_esperar_error('Cita con médico inexistente',
        'INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin) VALUES (1,-1,@qa_fecha,''08:00'',''08:30'')', 1644,
        'El médico de la cita no existe');
    CALL qa_esperar_error('Clave foránea de cita a médico',
        'INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin,estado) VALUES (1,-1,@qa_fecha,''08:00'',''08:30'',''CANCELADA'')', 1452, NULL);
    CALL qa_esperar_error('Cita parcialmente fuera de disponibilidad',
        'INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin) VALUES (1,1,@qa_fecha,''11:45'',''12:15'')', 1644,
        'La cita está fuera de la disponibilidad del médico');
    CALL qa_esperar_error('Disponibilidad duplicada',
        'INSERT INTO disponibilidades(id_medico,dia_semana,hora_inicio,hora_fin) VALUES (1,''MARTES'',''08:00'',''12:00'')', 1062, NULL);
    CALL qa_esperar_error('Disponibilidad con intervalo invertido',
        'INSERT INTO disponibilidades(id_medico,dia_semana,hora_inicio,hora_fin) VALUES (1,''MARTES'',''11:00'',''10:00'')', 3819, NULL);

    INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin) VALUES (1,1,dia_agenda,'09:30','10:00');
    SET nueva_cita = LAST_INSERT_ID();
    SET @qa_cita = nueva_cita;
    CALL qa_esperar_error('Citas superpuestas con distinta hora de inicio',
        'INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin) VALUES (2,1,@qa_fecha,''09:45'',''10:15'')', 1644,
        'El horario se cruza con otra cita del médico');
    CALL qa_esperar_error('Reprogramación fuera de disponibilidad',
        'UPDATE citas SET hora = ''07:30'', hora_fin = ''08:00'' WHERE id_cita = @qa_cita', 1644,
        'La cita está fuera de la disponibilidad del médico');
    CALL qa_esperar_error('Disponibilidad con citas futuras sin otra cobertura',
        'UPDATE disponibilidades SET estado = ''INACTIVO'' WHERE id_disponibilidad = 1', 1644,
        'La disponibilidad dejaría citas activas sin cobertura');
    UPDATE citas SET estado = 'CANCELADA' WHERE id_cita = nueva_cita;
    INSERT INTO citas(id_paciente,id_medico,fecha,hora,hora_fin) VALUES
        (2,1,dia_agenda,'09:30','10:00'), (2,1,dia_agenda,'10:00','10:30');
    CALL qa_verificar('Cita cancelada conservada y horario reutilizable',
        (SELECT COUNT(*) = 2 FROM citas WHERE id_medico = 1 AND fecha = dia_agenda AND hora = '09:30')
        AND (SELECT estado = 'CANCELADA' FROM citas WHERE id_cita = nueva_cita));
    CALL qa_esperar_error('Protección del historial de cita cancelada',
        'DELETE FROM citas WHERE id_cita = @qa_cita', 1644, 'La cita cancelada se conserva como historial');

    CALL qa_verificar('Atención vinculada a la cita, paciente y médico correctos',
        (SELECT COUNT(*) = 1 FROM atenciones a JOIN citas c USING (id_cita, id_medico)
          WHERE a.id_atencion = 1 AND c.id_paciente = 1 AND c.id_medico = 1));
    CALL qa_esperar_error('Atención con cita inexistente',
        'INSERT INTO atenciones(id_cita,id_medico,motivo_consulta) VALUES (-1,1,''Prueba'')', 1452, NULL);
    INSERT INTO medicos(id_usuario,documento,especialidad,numero_registro) VALUES (1,'99999999','Prueba','RM-QA');
    SET medico_2 = LAST_INSERT_ID();
    SET @qa_medico = medico_2;
    CALL qa_esperar_error('Atención con un médico ajeno a la cita',
        'INSERT INTO atenciones(id_cita,id_medico,motivo_consulta) VALUES (2,@qa_medico,''Prueba'')', 1452, NULL);
    CALL qa_esperar_error('Dos atenciones para la misma cita',
        'INSERT INTO atenciones(id_cita,id_medico,motivo_consulta) VALUES (1,1,''Prueba'')', 1062, NULL);
    CALL qa_esperar_error('Cambio de paciente en una cita con atención',
        'UPDATE citas SET id_paciente = 2 WHERE id_cita = 1', 1644, 'No se puede reasignar una cita con atención registrada');

    INSERT INTO facturas(id_paciente,numero,impuestos) VALUES (2,'FAC-QA',10.00);
    SET otra_factura = LAST_INSERT_ID();
    SET @qa_factura = otra_factura;
    CALL qa_esperar_error('Emisión de factura sin detalle',
        'UPDATE facturas SET estado = ''EMITIDA'' WHERE id_factura = @qa_factura', 1644,
        'La factura debe tener al menos un detalle para emitirse');
    CALL qa_esperar_error('Pago sobre factura en borrador',
        'INSERT INTO pagos(id_factura,valor,metodo_pago) VALUES (@qa_factura,1,''EFECTIVO'')', 1644,
        'El pago requiere una factura emitida y vigente');
    INSERT INTO detalle_factura(id_factura,concepto,cantidad,valor_unitario) VALUES
        (otra_factura,'Concepto A',2,25.00), (otra_factura,'Concepto B',1,40.00);
    UPDATE facturas SET estado = 'EMITIDA' WHERE id_factura = otra_factura;
    CALL qa_verificar('Varios detalles con subtotal de 90 y total de 100',
        (SELECT COUNT(*) = 2 FROM detalle_factura WHERE id_factura = otra_factura)
        AND (SELECT subtotal = 90.00 AND total = 100.00 FROM facturas WHERE id_factura = otra_factura));
    INSERT INTO pagos(id_factura,valor,metodo_pago) VALUES
        (otra_factura,30.00,'EFECTIVO'), (otra_factura,45.00,'CONSIGNACION');
    SET @qa_pago = (SELECT MIN(id_pago) FROM pagos WHERE id_factura = otra_factura);
    CALL qa_verificar('Dos abonos registrados y saldo de 25',
        (SELECT COUNT(*) = 2 AND SUM(valor) = 75.00 FROM pagos WHERE id_factura = otra_factura));
    CALL qa_esperar_error('Abono superior al saldo pendiente',
        'INSERT INTO pagos(id_factura,valor,metodo_pago) VALUES (@qa_factura,25.01,''EFECTIVO'')', 1644,
        'El valor del pago supera el saldo pendiente');
    CALL qa_esperar_error('Lote de pagos por encima del saldo',
        'INSERT INTO pagos(id_factura,valor,metodo_pago) VALUES (@qa_factura,15,''EFECTIVO''),(@qa_factura,15,''EFECTIVO'')',
        1644, 'El valor del pago supera el saldo pendiente');
    CALL qa_verificar('El lote inválido se revierte completo',
        (SELECT COUNT(*) = 2 AND SUM(valor) = 75.00 FROM pagos WHERE id_factura = otra_factura));
    INSERT INTO pagos(id_factura,valor,metodo_pago) VALUES (otra_factura,25.00,'EFECTIVO');
    CALL qa_verificar('Pago exacto del saldo pendiente',
        (SELECT SUM(valor) = 100.00 FROM pagos WHERE id_factura = otra_factura));

    INSERT INTO comprobantes(id_factura,id_pago,numero,tipo) VALUES
        (otra_factura,NULL,'COMP-QA-F','FACTURA'), (otra_factura,@qa_pago,'COMP-QA-P','PAGO');
    CALL qa_verificar('Comprobantes de factura y de pago vinculados',
        (SELECT COUNT(*) = 1 FROM comprobantes WHERE id_factura = otra_factura AND tipo = 'FACTURA' AND id_pago IS NULL)
        AND (SELECT COUNT(*) = 1 FROM comprobantes c JOIN pagos p USING (id_pago, id_factura)
            WHERE c.id_factura = otra_factura AND c.tipo = 'PAGO'));
    SET @qa_otro_pago = (SELECT MAX(id_pago) FROM pagos WHERE id_factura = otra_factura);
    CALL qa_esperar_error('Comprobante con pago de otra factura',
        'INSERT INTO comprobantes(id_factura,id_pago,numero,tipo) VALUES (1,@qa_otro_pago,''COMP-QA-X'',''PAGO'')', 1452, NULL);
    CALL qa_esperar_error('Comprobante de pago sin pago asociado',
        'INSERT INTO comprobantes(id_factura,numero,tipo) VALUES (@qa_factura,''COMP-QA-X'',''PAGO'')', 3819, NULL);
    CALL qa_esperar_error('Dos comprobantes para el mismo pago',
        'INSERT INTO comprobantes(id_factura,id_pago,numero,tipo) VALUES (@qa_factura,@qa_pago,''COMP-QA-X'',''PAGO'')', 1062, NULL);

    UPDATE facturas SET estado = 'ANULADA' WHERE id_factura = otra_factura;
    CALL qa_verificar('Anulación conserva factura, detalles, pagos y comprobantes',
        (SELECT estado = 'ANULADA' AND total = 100.00 AND fecha_anulacion IS NOT NULL FROM facturas WHERE id_factura = otra_factura)
        AND (SELECT COUNT(*) = 2 FROM detalle_factura WHERE id_factura = otra_factura)
        AND (SELECT COUNT(*) = 3 FROM pagos WHERE id_factura = otra_factura)
        AND (SELECT COUNT(*) = 2 FROM comprobantes WHERE id_factura = otra_factura));
    CALL qa_esperar_error('Nuevo pago sobre factura anulada',
        'INSERT INTO pagos(id_factura,valor,metodo_pago) VALUES (@qa_factura,1,''EFECTIVO'')', 1644,
        'El pago requiere una factura emitida y vigente');
    CALL qa_esperar_error('Cambio de importes en factura anulada',
        'UPDATE facturas SET impuestos = 20 WHERE id_factura = @qa_factura', 1644, 'La factura emitida o anulada conserva sus datos');
    CALL qa_esperar_error('Eliminación de una factura anulada',
        'DELETE FROM facturas WHERE id_factura = @qa_factura', 1644, 'Las facturas emitidas y anuladas se conservan');
    CALL qa_esperar_error('Modificación de pagos históricos',
        'UPDATE pagos SET valor = 1 WHERE id_pago = @qa_pago', 1644, 'Los pagos registrados se conservan como historial');

    ROLLBACK;
END$$

DELIMITER ;

SELECT VERSION() AS version_mysql;
CALL qa_fase4();

DROP PROCEDURE qa_fase4;
DROP PROCEDURE qa_esperar_error;
DROP PROCEDURE qa_verificar;
