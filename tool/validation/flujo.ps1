#requires -Version 7.0
[CmdletBinding()]
param([switch] $DejarIniciado, [string] $Evidencia)
$ErrorActionPreference = 'Stop'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$run = [Guid]::NewGuid().ToString('N').Substring(0, 10)
$project = "clinica-qa-$run"
$envFile = Join-Path ([IO.Path]::GetTempPath()) "$project.env"
$resultados = [Collections.Generic.List[string]]::new()
$fixturePassword = 'Qa!' + [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(18))
$adminMail = "admin-$run@example.test"
$doctorMail = "medico-$run@example.test"
$receiverMail = "recepcion-$run@example.test"

function FreePort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); $listener.LocalEndpoint.Port } finally { $listener.Stop() }
}
function RandomHex { [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(28)) }
$port = FreePort
$mailPort = FreePort
$url = "http://127.0.0.1:$port"

function DC([string[]] $Opciones) {
    & docker compose --project-name $project --env-file $envFile @Opciones
    if ($LASTEXITCODE -ne 0) { throw "Docker Compose falló en $($Opciones[0]) para $project." }
}

function Api {
    param([string] $Ruta, [string] $Metodo = 'GET', [string] $Token, [hashtable] $Datos, [int] $Esperado = 200)
    $headers = @{}
    if ($Token) { $headers.Authorization = "Bearer $Token" }
    $opciones = @{ Uri = "$url/api$Ruta"; Method = $Metodo; Headers = $headers; TimeoutSec = 20; SkipHttpErrorCheck = $true }
    if ($null -ne $Datos) {
        $opciones.ContentType = 'application/json; charset=utf-8'
        $opciones.Body = ConvertTo-Json -InputObject $Datos -Compress -Depth 10
    }
    $res = Invoke-WebRequest @opciones
    if ($res.StatusCode -ne $Esperado) { throw "Esperaba $Esperado y recibí $($res.StatusCode) para $Metodo $Ruta. $($res.Content)" }
    if ($res.Content -and ($res.Headers['Content-Type'] -join '') -match 'json') { return ConvertFrom-Json -InputObject $res.Content }
    return $res.Content
}

function Check([bool] $Condition, [string] $Label) {
    if (-not $Condition) { throw "Falló: $Label" }
    $row = 'OK | ' + $Label
    $resultados.Add($row)
    Write-Output $row
}

function User([string] $Correo, [string] $Rol, [string] $Nombre) {
    Api '/usuarios' POST $admin.token @{ nombre = $Nombre; correo = $Correo; rol = $Rol; estado = 'ACTIVO'; contrasena = $fixturePassword } 201
}

function Login([string] $Correo, [string] $Password = $fixturePassword) {
    Api '/auth/login' POST -Datos @{ correo = $Correo; contrasena = $Password }
}

Push-Location $raiz
try {
    @"
CLINIC_DB_PASSWORD=$(RandomHex)
CLINIC_DB_ROOT_PASSWORD=$(RandomHex)
CLINIC_JWT_SECRET=$([Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48)))
CLINIC_ADMIN_EMAIL=$adminMail
CLINIC_ADMIN_PASSWORD=$fixturePassword
CLINIC_WEB_PORT=$port
CLINIC_PUBLIC_URL=$url
CLINIC_MAIL_PORT=$mailPort
CLINIC_MAIL_FROM=qa@example.test
CLINIC_SMTP_HOST=mail
COMPOSE_PROFILES=correo-local
"@ | Set-Content -LiteralPath $envFile -Encoding utf8NoBOM
    DC @('up','--build','--wait','--wait-timeout','180')
    $web = Invoke-WebRequest -Uri $url
    $appFile = [regex]::Match($web.Content, 'src="(/assets/[^"]+\.js)"').Groups[1].Value
    Check ($web.StatusCode -eq 200 -and $appFile -and (Invoke-WebRequest -Uri "$url$appFile").StatusCode -eq 200) 'Nginx entrega la aplicación React compilada'
    Check ((Invoke-WebRequest -Uri "$url/prototipo/").Content -match 'Prototipo de Fase 5') 'Prototipo accesible desde /prototipo/'
    Check ((Invoke-RestMethod "$url/actuator/health").status -eq 'UP') 'API conectada a la base de datos'
    Check ((Invoke-RestMethod "$url/v3/api-docs").paths.PSObject.Properties.Name -contains '/api/citas') 'Swagger publica el contrato de citas'
    $dbInfo = DC @('exec','-T','db','sh','-c','MYSQL_PWD=$MYSQL_PASSWORD mysql -N -u "$MYSQL_USER" "$MYSQL_DATABASE" -e "SELECT VERSION(); SELECT COUNT(*) FROM flyway_schema_history WHERE success=1 AND version IS NOT NULL;"')
    Check ($dbInfo[0] -match '^8\.0\.' -and $dbInfo[1] -eq '3') "MySQL $($dbInfo[0]) y tres migraciones Flyway aplicadas"
    $null = Api '/panel' -Esperado 401
    $null = Api '/auth/login' POST -Datos @{ correo = $adminMail; contrasena = 'incorrecta' } -Esperado 401
    $admin = Login $adminMail
    Check ($admin.usuario.rol -eq 'ADMINISTRADOR' -and $admin.token.Split('.').Length -eq 3) 'JWT emitido para administrador y API protegida'
    $user = User $doctorMail 'MEDICO' 'Médico de prueba'
    $receiver = User $receiverMail 'RECEPCIONISTA' 'Recepción de prueba'
    $medSession = Login $doctorMail
    $recSession = Login $receiverMail
    Check ((Api '/panel' -Token $admin.token).indicadores.etiqueta -contains 'Médicos activos' -and
        (Api '/panel' -Token $recSession.token).indicadores.etiqueta -contains 'Por atender' -and
        (Api '/panel' -Token $medSession.token).indicadores.etiqueta -contains 'Mis citas hoy') 'Indicadores diferenciados por rol'
    $specialty = Api '/especialidades' POST $admin.token @{ nombre = 'Pediatría QA'; descripcion = 'Validación'; estado = 'ACTIVO' } 201
    $doctor = Api '/medicos' POST $admin.token @{ idUsuario = $user.idUsuario; idEspecialidad = $specialty.idEspecialidad; documento = 'MED-001'; numeroRegistro = 'RM-QA'; estado = 'ACTIVO' } 201
    Check ($doctor.especialidad -eq 'Pediatría QA' -and (Api '/medicos' -Token $recSession.token).idMedico -contains $doctor.idMedico) 'Catálogo y perfil médico disponibles en recepción'
    $null = Api '/usuarios' -Token $recSession.token -Esperado 403
    $null = Api '/facturas' -Token $medSession.token -Esperado 403
    $null = Api '/configuracion' -Token $recSession.token -Esperado 403
    Check $true '403 por rol para usuarios, facturación y configuración'
    $patientInput = @{ documento = 'PAC-001'; nombres = 'Paciente'; apellidos = 'Prueba'; estado = 'ACTIVO' }
    $patient = Api '/pacientes' POST $recSession.token $patientInput 201
    $null = Api '/pacientes' POST $recSession.token $patientInput 409
    $null = Api "/historias-clinicas/$($patient.idPaciente)" -Token $medSession.token -Esperado 403
    Check ($patient.idPaciente -gt 0) 'Paciente persistido, duplicado rechazado y acceso clínico condicionado a una cita'
    $future = [DateTime]::UtcNow.Date.AddDays(3)
    $days = @('DOMINGO','LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO')
    $availability = @{ idMedico = $doctor.idMedico; diaSemana = $days[[int]$future.DayOfWeek]; horaInicio = '08:00'; horaFin = '12:00'; estado = 'ACTIVO' }
    $franja = Api '/disponibilidades' POST $admin.token $availability 201
    $appointment = @{ idPaciente = $patient.idPaciente; idMedico = $doctor.idMedico; fecha = $future.ToString('yyyy-MM-dd'); hora = '09:00'; horaFin = '09:30'; motivoConsulta = 'Control de prueba' }
    $cita = Api '/citas' POST $recSession.token $appointment 201
    $citaUrl = "/citas/$($cita.idCita)"
    $null = Api '/citas' POST $recSession.token $appointment 409
    $outside = $appointment.Clone()
    $outside.hora = '13:00'
    $outside.horaFin = '13:30'
    $null = Api '/citas' POST $recSession.token $outside 409
    $inactive = $availability.Clone()
    $inactive.estado = 'INACTIVO'
    $null = Api "/disponibilidades/$($franja.idDisponibilidad)" PUT $admin.token $inactive 409
    Check ((Api '/citas' -Token $medSession.token).idCita -contains $cita.idCita) 'Cita visible en la agenda médica. MySQL rechaza traslapes y citas fuera de disponibilidad'
    $moved = Api "$citaUrl/reprogramar" POST $recSession.token @{ idMedico = $doctor.idMedico; fecha = $appointment.fecha; hora = '10:00'; horaFin = '10:30'; motivo = 'Cambio solicitado' }
    $history = Api "$citaUrl/historial" -Token $recSession.token
    Check ($moved.estado -eq 'PROGRAMADA' -and $history[0].operacion -eq 'REPROGRAMACION' -and $history[0].horaAnterior -match '^09:00' -and $history[0].horaNueva -match '^10:00') 'Reprogramación conserva el estado y registra el intervalo anterior y el nuevo'
    $replacement = Api '/citas' POST $recSession.token $appointment 201
    $canceled = Api "/citas/$($replacement.idCita)/cancelar" POST $recSession.token @{ motivo = 'Solicitud de prueba' }
    $replacement2 = Api '/citas' POST $recSession.token $appointment 201
    Check ($canceled.estado -eq 'CANCELADA' -and $replacement2.idCita -ne $replacement.idCita) 'La cita cancelada se conserva y libera la franja'
    $null = Api "$citaUrl/iniciar-atencion" POST $recSession.token -Esperado 403
    $inProgress = Api "$citaUrl/iniciar-atencion" POST $medSession.token
    $visit = Api "$citaUrl/atencion" POST $medSession.token @{ diagnostico = 'Diagnóstico ficticio de prueba'; tratamiento = 'Indicaciones ficticias'; resultado = 'Verificación' } 201
    $file = Api "/historias-clinicas/$($patient.idPaciente)" -Token $medSession.token
    Check ($inProgress.estado -eq 'EN_ATENCION' -and $file.atenciones[0].idAtencion -eq $visit.idAtencion -and (Api $citaUrl -Token $medSession.token).estado -eq 'ATENDIDA') 'Atención y nota guardadas en la historia. Recepción no puede atender'
    $invoice = Api '/facturas' POST $recSession.token @{ idPaciente = $patient.idPaciente; numero = 'QA-FAC-001'; impuestos = 10; detalles = @(
        @{ concepto = 'Consulta'; cantidad = 2; valorUnitario = 25 }, @{ concepto = 'Control'; cantidad = 1; valorUnitario = 40 }) } 201
    $billUrl = "/facturas/$($invoice.factura.idFactura)"
    $issued = Api "$billUrl/emitir" POST $recSession.token
    Check ($issued.factura.total -eq 100 -and $issued.comprobantes[0].tipo -eq 'FACTURA') 'Factura emitida con dos detalles, impuestos y comprobante'
    $null = Api "$billUrl/pagos" POST $recSession.token @{ valor = 40; metodoPago = 'EFECTIVO' } 201
    $null = Api "$billUrl/pagos" POST $recSession.token @{ valor = 61; metodoPago = 'EFECTIVO' } 409
    $partial = Api "$billUrl/pagos" POST $recSession.token @{ valor = 25; metodoPago = 'TRANSFERENCIA' } 201
    $paid = Api "$billUrl/pagos" POST $recSession.token @{ valor = 35; metodoPago = 'TRANSFERENCIA' } 201
    Check ($partial.factura.saldo -eq 35 -and $paid.factura.saldo -eq 0 -and $paid.comprobantes.Count -eq 4) 'Abonos parciales y exactos registrados. Pago superior al saldo rechazado'
    $null = Api "$billUrl/anular" POST $recSession.token -Esperado 403
    $voided = Api "$billUrl/anular" POST $admin.token
    $null = Api "$billUrl/pagos" POST $recSession.token @{ valor = 1; metodoPago = 'EFECTIVO' } 409
    Check ($voided.factura.estado -eq 'ANULADA' -and $voided.pagos.Count -eq 3 -and $voided.detalles.Count -eq 2) 'Anulación exclusiva de administración conserva documentos y bloquea pagos'
    $config = Api '/configuracion' PUT $admin.token @{ nombreClinica = 'Clínica Vida QA'; telefonoClinica = '3001234567' }
    $csv = Api '/reportes/csv' POST $admin.token
    $notes = @(Api '/notificaciones' -Token $medSession.token)
    $note = Api "/notificaciones/$($notes[0].idNotificacion)/leer" POST $medSession.token
    Check ($csv -match 'pagos_registrados' -and $note.estado -eq 'LEIDA' -and $config[0].valor -eq 'Clínica Vida QA') 'Exportación CSV, configuración y notificaciones integradas'
    $null = Api '/auth/recuperar' POST -Datos @{ correo = $receiverMail } -Esperado 202
    $mail = Invoke-RestMethod "http://127.0.0.1:$mailPort/api/v1/messages"
    $letter = Invoke-RestMethod "http://127.0.0.1:$mailPort/api/v1/message/$($mail.messages[0].ID)"
    $resetToken = [regex]::Match($letter.Text, '#token=([A-Za-z0-9_-]+)').Groups[1].Value
    if (-not $resetToken) { throw 'Mailpit no recibió un enlace válido de recuperación.' }
    $replacementPassword = $fixturePassword + 'X'
    $null = Api '/auth/restablecer' POST -Datos @{ contrasena = $replacementPassword; token = $resetToken } -Esperado 204
    $null = Api '/auth/restablecer' POST -Datos @{ contrasena = $replacementPassword; token = $resetToken } -Esperado 400
    $null = Api '/auth/yo' -Token $recSession.token -Esperado 401
    $recSession = Login $receiverMail $replacementPassword
    Check ($recSession.usuario.rol -eq 'RECEPCIONISTA') 'Recuperación por correo, enlace de un único uso y revocación de sesión anterior'
    DC @('down')
    DC @('up','--wait','--wait-timeout','180')
    $afterRestart = Api $billUrl -Token $recSession.token
    Check ($afterRestart.factura.estado -eq 'ANULADA' -and $afterRestart.pagos.Count -eq 3 -and (Api "/pacientes/$($patient.idPaciente)" -Token $recSession.token).documento -eq 'PAC-001') 'Pacientes, facturas, pagos y sesión persisten al reiniciar MySQL y la API'
    $null = Api '/auth/logout' POST $recSession.token -Esperado 204
    $null = Api '/auth/yo' -Token $recSession.token -Esperado 401
    Check $true 'Cierre de sesión revoca el JWT en el servidor'
    if ($Evidencia) { $resultados | Set-Content -LiteralPath $Evidencia -Encoding utf8 }
    Write-Output "Validaciones superadas: $($resultados.Count)"
} catch {
    DC @('ps','-a')
    DC @('logs','--tail=60','api','web')
    throw
} finally {
    if ($DejarIniciado) { Write-Output "Pruebas disponibles en $url. Proyecto $project. Archivo de entorno: $envFile" }
    else {
        try { DC @('down') } finally { if (Test-Path -LiteralPath $envFile) { Remove-Item -LiteralPath $envFile } }
    }
    Pop-Location
}
