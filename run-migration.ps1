# Script pour executer une migration SQL specifique
# Usage: .\run-migration.ps1 database\schema\03_phase3_referentials.sql

param (
    [Parameter(Mandatory = $true)]
    [string]$ScriptPath
)

# Configuration
$PSQL = "C:\Program Files\PostgreSQL\16\bin\psql.exe"
$DB_NAME = "erp_system"
$DB_USER = "postgres"
$envFile = "backend\.env"

# Recuperer le mot de passe depuis .env
$DB_PASSWORD = ""
if (Test-Path $envFile) {
    $envContent = Get-Content $envFile
    foreach ($line in $envContent) {
        if ($line -match "^DB_PASSWORD=(.+)$") {
            $DB_PASSWORD = $matches[1]
            break
        }
    }
}

if ([string]::IsNullOrEmpty($DB_PASSWORD)) {
    Write-Host "Erreur: Mot de passe non trouve dans $envFile" -ForegroundColor Red
    exit 1
}

$env:PGPASSWORD = $DB_PASSWORD

Write-Host "Execution de la migration: $ScriptPath" -ForegroundColor Cyan
& $PSQL -U $DB_USER -d $DB_NAME -f $ScriptPath

if ($LASTEXITCODE -eq 0) {
    Write-Host "OK Migration reussie!" -ForegroundColor Green
}
else {
    Write-Host "ERREUR Echec de la migration!" -ForegroundColor Red
}

Remove-Item Env:\PGPASSWORD
