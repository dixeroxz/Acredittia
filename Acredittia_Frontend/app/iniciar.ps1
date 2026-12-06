# Levanta ACREDITTIA con Docker Compose y espera a que la API responda.
# Uso:  .\iniciar.ps1            construye y levanta
#       .\iniciar.ps1 -Bajar     detiene (conserva los datos)
#       .\iniciar.ps1 -Limpiar   detiene y borra base de datos y archivos subidos
param([switch]$Bajar, [switch]$Limpiar)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

docker compose version | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Se necesita Docker con el plugin Compose v2." }

if ($Bajar)   { docker compose down; exit 0 }
if ($Limpiar) { docker compose down -v; exit 0 }

if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
  Write-Host "Se creó .env desde .env.example (cambia las claves marcadas con 'cambiar-')."
}

docker compose up --build -d

function Leer($nombre, $defecto) {
  $l = Select-String -Path .env -Pattern "^$nombre=" | Select-Object -First 1
  if ($l) { return ($l.Line -split "=", 2)[1] } else { return $defecto }
}
$api = Leer "API_PORT" "8000"
$web = Leer "WEB_PORT" "3000"

Write-Host "Esperando a la API en http://localhost:$api/health ..."
for ($i = 0; $i -lt 90; $i++) {
  try {
    Invoke-WebRequest -Uri "http://localhost:$api/health" -UseBasicParsing -TimeoutSec 3 | Out-Null
    Write-Host ""
    Write-Host "Listo."
    Write-Host "  Aplicación web : http://localhost:$web"
    Write-Host "  API (OpenAPI)  : http://localhost:$api/docs"
    docker compose ps
    exit 0
  } catch { Write-Host -NoNewline "."; Start-Sleep -Seconds 2 }
}
Write-Host ""
throw "La API no respondió a tiempo. Revisa: docker compose logs migrate api"
