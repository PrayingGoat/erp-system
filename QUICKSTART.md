# Guide de Démarrage Rapide - Backend ERP

## Installation PostgreSQL (si pas déjà installé)

### Windows
1. Télécharger depuis: https://www.postgresql.org/download/windows/
2. Installer avec les paramètres par défaut
3. Noter le mot de passe configuré pour l'utilisateur `postgres`

## Configuration du Backend

### Étape 1: Installation des dépendances

```powershell
cd c:\GESTION\erp-system\backend
npm install
```

### Étape 2: Configuration de la base de données

Modifier le fichier `.env` avec vos paramètres PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=erp_system
DB_USER=postgres
DB_PASSWORD=VOTRE_MOT_DE_PASSE_ICI
```

### Étape 3: Créer la base de données

Ouvrir PowerShell et exécuter:

```powershell
# Connexion à PostgreSQL
psql -U postgres

# Dans l'interface psql, taper:
CREATE DATABASE erp_system;
\q
```

### Étape 4: Créer les tables

```powershell
cd c:\GESTION\erp-system

# Créer les tables fondamentales
psql -U postgres -d erp_system -f database\schema\01_phase1_foundation.sql

# Charger les données initiales (rôles, permissions, etc.)
psql -U postgres -d erp_system -f database\schema\02_seed_data.sql
```

### Étape 5: Démarrer le serveur

```powershell
cd c:\GESTION\erp-system\backend
npm run dev
```

Le serveur devrait démarrer sur http://localhost:5000

## Test du serveur

### 1. Test de santé

Ouvrir un navigateur: http://localhost:5000/health

Vous devriez voir:
```json
{
  "status": "OK",
  "timestamp": "...",
  "environment": "development"
}
```

### 2. Test d'inscription (avec Postman ou curl)

```powershell
# Avec curl (Windows PowerShell)
Invoke-WebRequest -Uri http://localhost:5000/api/v1/auth/register `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"admin@erp.com","password":"Admin123","firstName":"Admin","lastName":"System"}'
```

### 3. Test de connexion

```powershell
Invoke-WebRequest -Uri http://localhost:5000/api/v1/auth/login `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"admin@erp.com","password":"Admin123"}'
```

Vous recevrez un token JWT à utiliser pour les requêtes protégées.

## Prochaine étape

Une fois le backend opérationnel, nous pouvons:
1. Créer le frontend React
2. Développer le module Articles
3. Développer le module Achats
4. Etc.

## Dépannage

### Erreur: "Database connection failed"
- Vérifier que PostgreSQL est démarré
- Vérifier les informations de connexion dans `.env`
- Vérifier que la base `erp_system` existe

### Erreur: "Port already in use"
- Changer le PORT dans `.env`
- Ou arrêter l'application qui utilise le port 5000
