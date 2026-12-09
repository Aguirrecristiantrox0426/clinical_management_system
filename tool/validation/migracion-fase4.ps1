#requires -Version 7.0
[CmdletBinding()]
param([string] $ImagenApi = 'clinica-vida-api:validacion-migracion')
$ErrorActionPreference = 'Stop'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$network = 'clinica-migracion-' + [Guid]::NewGuid().ToString('N').Substring(0, 10)
$database = "$network-db"
$api = "$network-api"
$config = Join-Path ([IO.Path]::GetTempPath()) "$network.env"
$secret = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24))

function Require-Docker {
    if ($LASTEXITCODE -ne 0) { throw "Falló el paso de Docker para $network." }
}

function Wait-Ready([scriptblock] $Probe, [string] $Label) {
    for ($i = 0; $i -lt 35; $i++) {
        if (& $Probe) { return }
        Start-Sleep -Seconds 2
    }
    throw "$Label no estuvo listo en el tiempo esperado."
}

Push-Location $raiz
try {
    docker build -f infra/docker/api.Dockerfile -t $ImagenApi .
    Require-Docker
    docker network create $network | Out-Null
    Require-Docker
    @"
MYSQL_DATABASE=clinical_management_system
MYSQL_USER=clinic
MYSQL_PASSWORD=$secret
MYSQL_ROOT_PASSWORD=$([Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24)))
CLINIC_DB_URL=jdbc:mysql://db:3306/clinical_management_system?connectionTimeZone=America/Bogota&forceConnectionTimeZoneToSession=true
CLINIC_DB_USER=clinic
CLINIC_DB_PASSWORD=$secret
CLINIC_JWT_SECRET=$([Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48)))
SPRING_FLYWAY_BASELINE_ON_MIGRATE=true
SPRING_FLYWAY_BASELINE_VERSION=1
"@ | Set-Content -LiteralPath $config -Encoding utf8NoBOM
    docker run --rm --detach --name $database --network $network --network-alias db --tmpfs /var/lib/mysql:rw --env-file $config mysql:8.0.46 --skip-log-bin | Out-Null
    Require-Docker
    Wait-Ready {
        docker exec $database sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -h 127.0.0.1 -u "$MYSQL_USER" "$MYSQL_DATABASE" -e "SELECT 1"' 2>$null | Out-Null
        $LASTEXITCODE -eq 0
    } MySQL

    $savedEncoding = $OutputEncoding
    $OutputEncoding = [Text.UTF8Encoding]::new($false)
    try {
        $legacy = Get-Content -Raw -Encoding UTF8 -LiteralPath 'docs/fase-4/referencia/Fase4_script.sql'
        # Docker ya creó el esquema temporal. Las tablas y los datos provienen del SQL anterior.
        $legacy = $legacy -replace '(?s)CREATE DATABASE IF NOT EXISTS clinical_management_system\s+CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;', ''
        ($legacy + [Environment]::NewLine + "UPDATE citas SET estado='REPROGRAMADA' WHERE id_cita=2;") |
            docker exec -i $database sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql --default-character-set=utf8mb4 -u "$MYSQL_USER" "$MYSQL_DATABASE"'
        Require-Docker
        docker run --rm --detach --name $api --network $network --env-file $config $ImagenApi | Out-Null
        Require-Docker
        Wait-Ready {
            docker exec $api wget -qO- 'http://127.0.0.1:8080/actuator/health' 2>$null | Out-Null
            $LASTEXITCODE -eq 0
        } API

        $query = @'
SELECT 'Flyway',GROUP_CONCAT(CONCAT(version,' ',type) ORDER BY installed_rank) FROM flyway_schema_history WHERE success=1 AND version IS NOT NULL;
SELECT 'Cita',c.estado,h.operacion FROM citas c JOIN historiales_citas h USING (id_cita) WHERE id_cita=2;
SELECT 'Especialidad',e.nombre FROM medicos m JOIN especialidades e USING (id_especialidad) WHERE id_medico=1;
SELECT 'Atención',a.id_atencion,h.id_paciente FROM atenciones a JOIN historias_clinicas h USING (id_historia);
SELECT 'Facturación',(SELECT COUNT(*) FROM detalle_factura),(SELECT COUNT(*) FROM pagos),(SELECT COUNT(*) FROM comprobantes);
'@
        $result = $query | docker exec -i $database sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql --default-character-set=utf8mb4 -NBr -u "$MYSQL_USER" "$MYSQL_DATABASE"'
        Require-Docker
        $output = $result -join [Environment]::NewLine
        if ($output -notmatch '1 BASELINE,2 SQL,3 SQL' -or $output -notmatch 'Cita\s+PROGRAMADA\s+REPROGRAMACION' -or
            $output -notmatch 'Especialidad\s+Medicina general' -or $output -notmatch 'Atención\s+1\s+1' -or
            $output -notmatch 'Facturación\s+2\s+2\s+3') {
            throw "Resultado de migración inesperado. $output"
        }
        $result
        Write-Output 'OK | Migración del esquema de la Fase 4 y conservación de datos ficticios'
    } finally { $OutputEncoding = $savedEncoding }
} catch {
    if (docker container ls -q --filter "name=^/$api$") { docker logs --tail 35 $api }
    throw
} finally {
    if (docker container ls -q --filter "name=^/$api$") { docker stop $api | Out-Null }
    if (docker container ls -q --filter "name=^/$database$") { docker stop $database | Out-Null }
    if (docker network ls -q --filter "name=^$network$") { docker network rm $network | Out-Null }
    if (Test-Path -LiteralPath $config) { Remove-Item -LiteralPath $config }
    Pop-Location
}
