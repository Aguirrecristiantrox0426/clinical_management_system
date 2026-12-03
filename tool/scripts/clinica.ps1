#requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Position=0)][ValidateSet('preparar','iniciar','detener','base','migrar','probar','validar','logs')]
    [string] $Accion = 'validar'
)
$ErrorActionPreference = 'Stop'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
Push-Location $raiz

function Compose([string[]] $Opciones) {
    & docker compose @Opciones
    if ($LASTEXITCODE -ne 0) { throw "Docker Compose falló en $($Opciones[0]) con código $LASTEXITCODE." }
}

try {
    if ($Accion -eq 'preparar') {
        if (Test-Path -LiteralPath '.env') { Write-Output '.env ya existe. Puedes editarlo y conservar las credenciales de la base.'; return }
        $correo = Read-Host 'Correo del primer administrador'
        if ($correo -notmatch '^[^\s@#$''=]+@[^\s@#$''=]+\.[^\s@#$''=]+$') { throw 'Escribe un correo válido.' }
        $secreta = Read-Host 'Contraseña inicial (al menos 12 caracteres)' -MaskInput
        if ($secreta.Length -lt 12 -or [Text.Encoding]::UTF8.GetByteCount($secreta) -gt 72 -or $secreta -match "['\\\r\n]") {
            throw 'Usa entre 12 caracteres y 72 bytes, sin comillas simples ni barras invertidas.'
        }
        $texto = (Get-Content -Raw -LiteralPath '.env.example').
            Replace("CLINIC_DB_PASSWORD=", 'CLINIC_DB_PASSWORD=' + [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24))).
            Replace("CLINIC_DB_ROOT_PASSWORD=", 'CLINIC_DB_ROOT_PASSWORD=' + [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24))).
            Replace("CLINIC_JWT_SECRET=", 'CLINIC_JWT_SECRET=' + [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))).
            Replace("CLINIC_ADMIN_EMAIL=", "CLINIC_ADMIN_EMAIL='$correo'").
            Replace("CLINIC_ADMIN_PASSWORD=", "CLINIC_ADMIN_PASSWORD='$secreta'")
        Set-Content -LiteralPath '.env' -Encoding utf8NoBOM -Value $texto
        Write-Output 'Entorno preparado. Ejecuta el comando iniciar.'
        return
    }
    if ($Accion -eq 'probar') {
        & (Join-Path $raiz 'tool/validation/flujo.ps1')
        return
    }
    if (-not (Test-Path -LiteralPath '.env')) { throw 'Ejecuta preparar para crear la configuración local.' }
    switch ($Accion) {
        'iniciar' {
            Compose @('up','--build','--wait','--wait-timeout','180')
            $port = (Select-String -LiteralPath '.env' -Pattern '^CLINIC_WEB_PORT=(\d+)$').Matches.Groups[1].Value
            Write-Output "Clínica Vida disponible en http://localhost:$port"
        }
        'detener' { Compose @('down') }
        'base' { Compose @('up','-d','--wait','db') }
        'migrar' {
            Compose @('up','-d','--wait','db')
            Compose @('up','-d','--build','--force-recreate','--wait','--wait-timeout','180','api')
            Compose @('restart','web')
        }
        'validar' {
            Compose @('ps')
            Compose @('exec','-T','api','wget','-qO-','http://localhost:8080/actuator/health')
            Compose @('exec','-T','db','sh','-c','MYSQL_PWD=$MYSQL_PASSWORD mysql -u "$MYSQL_USER" "$MYSQL_DATABASE" -e "SELECT VERSION() AS mysql; SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank;"')
        }
        'logs' { Compose @('logs','--tail=80','db','api','web') }
    }
} finally { Pop-Location }
