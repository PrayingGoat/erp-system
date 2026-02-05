# Script pour créer les tables de la base de données ERP
# Ce script demande le mot de passe PostgreSQL

$PSQL = "C:\Program Files\PostgreSQL\16\bin\psql.exe"
$DB_NAME = "erp_system"
$DB_USER = "postgres"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Creation des tables ERP System" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Lire le mot de passe depuis .env si disponible
$envFile = "backend\.env"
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

# Si pas de mot de passe dans .env, utiliser variable d'environnement
if ([string]::IsNullOrEmpty($DB_PASSWORD)) {
    Write-Host "Mot de passe PostgreSQL non trouvé dans .env" -ForegroundColor Yellow
    Write-Host "Le script va vous demander le mot de passe..." -ForegroundColor Yellow
    Write-Host ""
    
    # Utiliser psql sans -w pour laisser l'utilisateur entrer le mot de passe
    Write-Host "Etape 1/2: Creation des tables fondamentales..." -ForegroundColor Yellow
    & $PSQL -U $DB_USER -d $DB_NAME -f "database\schema\01_phase1_foundation.sql"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Tables fondamentales creees!" -ForegroundColor Green
    }
    else {
        Write-Host "ERREUR lors de la creation des tables!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host ""
    Write-Host "Etape 2/2: Chargement des donnees initiales..." -ForegroundColor Yellow
    & $PSQL -U $DB_USER -d $DB_NAME -f "database\schema\02_seed_data.sql"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Donnees initiales chargees!" -ForegroundColor Green
    }
    else {
        Write-Host "ERREUR lors du chargement!" -ForegroundColor Red
        exit 1
    }
    
}
else {
    # Utiliser le mot de passe depuis .env
    $env:PGPASSWORD = $DB_PASSWORD
    
    Write-Host "Etape 1/2: Creation des tables fondamentales..." -ForegroundColor Yellow
    & $PSQL -U $DB_USER -d $DB_NAME -f "database\schema\01_phase1_foundation.sql"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Tables fondamentales creees!" -ForegroundColor Green
    }
    else {
        Write-Host "ERREUR lors de la creation!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host ""
    Write-Host "Etape 2/2: Chargement des donnees initiales..." -ForegroundColor Yellow
    & $PSQL -U $DB_USER -d $DB_NAME -f "database\schema\02_seed_data.sql"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Donnees initiales chargees!" -ForegroundColor Green
    }
    else {
        Write-Host "ERREUR lors du chargement!" -ForegroundColor Red
        exit 1
    }
    
    # Nettoyer la variable d'environnement
    Remove-Item Env:\PGPASSWORD
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  OK Base de donnees configuree!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Prochaines etapes:" -ForegroundColor Yellow
Write-Host "  1. cd backend" -ForegroundColor White
Write-Host "  2. npm run dev" -ForegroundColor White
Write-Host ""
