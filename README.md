# 🚀 Guide de Démarrage - ERP System

## Prérequis

- **Node.js** (v16 ou supérieur)
- **PostgreSQL** (v12 ou supérieur)
- **npm** ou **yarn**

---

## 📦 Installation Rapide

### 1. Backend

```powershell
# Aller dans le dossier backend
cd c:\GESTION\erp-system\backend

# Installer les dépendances
npm install
```

### 2. Frontend

```powershell
# Aller dans le dossier frontend
cd c:\GESTION\erp-system\frontend

# Installer les dépendances
npm install
```

---

## 🗄️ Configuration de la Base de Données

### Créer la base de données

```powershell
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base
CREATE DATABASE erp_system;
\q
```

### Exécuter les migrations

```powershell
# Depuis la racine du projet
cd c:\GESTION\erp-system

# Créer les tables
psql -U postgres -d erp_system -f database\schema\01_phase1_foundation.sql

# Charger les données initiales (rôles, permissions)
psql -U postgres -d erp_system -f database\schema\02_seed_data.sql

# Modules supplémentaires
psql -U postgres -d erp_system -f database\schema\03_phase3_referentials.sql
psql -U postgres -d erp_system -f database\schema\04_phase4_purchases.sql
psql -U postgres -d erp_system -f database\schema\05_phase5_stock.sql
psql -U postgres -d erp_system -f database\schema\06_phase6_sales.sql
```

### Créer l'utilisateur admin

```powershell
cd c:\GESTION\erp-system\backend

# Exécuter le script de création admin
node scripts\force-seed-raw.js
```

---

## ▶️ Lancement de l'Application

### Terminal 1 - Backend

```powershell
cd c:\GESTION\erp-system\backend
npm run dev
```

Le backend démarre sur **http://localhost:5000**

### Terminal 2 - Frontend

```powershell
cd c:\GESTION\erp-system\frontend
npm run dev
```

Le frontend démarre sur **http://localhost:3000**

---

## 🔐 Connexion

Ouvrez votre navigateur sur **http://localhost:3000**

**Identifiants par défaut :**
- **Email :** `admin@company.com`
- **Mot de passe :** `password123`

---

## 📂 Structure du Projet

```
erp-system/
├── backend/              # API Node.js + Express
│   ├── src/
│   │   ├── controllers/  # Logique métier
│   │   ├── models/       # Modèles Sequelize
│   │   ├── routes/       # Routes API
│   │   ├── services/     # Services métier
│   │   └── middleware/   # Auth, RBAC, etc.
│   └── scripts/          # Scripts utilitaires
│
├── frontend/             # Application React
│   ├── src/
│   │   ├── pages/        # Pages de l'application
│   │   ├── components/   # Composants réutilisables
│   │   ├── context/      # Context API (Auth)
│   │   └── api/          # Configuration Axios
│
└── database/
    └── schema/           # Scripts SQL de migration
```

---

## 🛠️ Fonctionnalités Disponibles

### ✅ Modules Implémentés

- **Authentification** (JWT + RBAC)
- **Dashboard** (KPIs et statistiques)
- **Articles** (Gestion du catalogue produits)
- **Clients** (Gestion des clients)
- **Fournisseurs** (Gestion des fournisseurs)
- **Achats** (Demandes d'achat, Bons de commande, Réceptions)
- **Ventes** (Commandes clients, Bons de livraison)
- **Stock** (Mouvements, Niveaux, Inventaires)
- **Inventaires** (Comptages et ajustements)

---

## 🔧 Dépannage

### Le backend ne démarre pas

- Vérifiez que PostgreSQL est démarré
- Vérifiez le fichier `backend/.env` (mot de passe DB)
- Vérifiez que la base `erp_system` existe

### Erreur "Invalid credentials"

- Assurez-vous d'avoir exécuté `node scripts\force-seed-raw.js`
- Utilisez les identifiants : `admin@company.com` / `password123`

### Le frontend ne charge pas les données

- Vérifiez que le backend est démarré sur le port 5000
- Ouvrez la console du navigateur (F12) pour voir les erreurs
- Vérifiez que vous êtes bien connecté

### Port déjà utilisé

**Backend (5000) :**
```env
# Dans backend/.env
PORT=5001
```

**Frontend (3000) :**
```powershell
# Vite vous proposera automatiquement un autre port
```

---

## 📞 Support

Pour toute question ou problème, vérifiez :
1. Les logs du backend (dans le terminal)
2. La console du navigateur (F12)
3. Les fichiers de log dans `backend/logs/`

---

## 🎯 Prochaines Étapes

1. Créer des articles dans le module **Articles**
2. Créer des clients et fournisseurs
3. Tester une commande client complète
4. Explorer le dashboard pour voir les KPIs

**Bon développement ! 🚀**
