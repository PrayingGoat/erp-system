# ERP System - Backend

Application de gestion intégrée Achats/Ventes/Stock/Inventaires pour grande entreprise.

## Stack Technique

- **Backend**: Node.js + Express.js
- **Base de données**: PostgreSQL 14+
- **ORM**: Sequelize
- **Authentification**: JWT (JSON Web Tokens)
- **Validation**: Express-validator
- **Logging**: Winston

## Prérequis

- Node.js 16+ 
- PostgreSQL 14+
- npm ou yarn

## Installation

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer les variables d'environnement

Copier `.env.example` vers `.env` et configurer:

```bash
cp .env.example .env
```

Éditer `.env` et configurer vos paramètres:
- `DB_*`: Configuration PostgreSQL
- `JWT_SECRET`: Clé secrète JWT (IMPORTANT: Changer en production!)
- `PORT`: Port du serveur (défaut: 5000)

### 3. Créer la base de données

```bash
# Connexion à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE erp_system;
\q
```

### 4. Exécuter les scripts SQL

```bash
# Script Phase 1 (tables fondamentales)
psql -U postgres -d erp_system -f ../database/schema/01_phase1_foundation.sql

# Script données initiales (rôles, permissions, etc.)
psql -U postgres -d erp_system -f ../database/schema/02_seed_data.sql
```

## Démarrage

### Mode développement (avec nodemon)

```bash
npm run dev
```

### Mode production

```bash
npm start
```

Le serveur démarre sur `http://localhost:5000`

## Endpoints API

### Santé du serveur

- **GET** `/health` - Vérifier l'état du serveur

### Authentification

- **POST** `/api/v1/auth/register` - Créer un compte
- **POST** `/api/v1/auth/login` - Se connecter
- **GET** `/api/v1/auth/me` - Obtenir le profil (protégé)
- **POST** `/api/v1/auth/logout` - Se déconnecter (protégé)

## Structure du Projet

```
backend/
├── src/
│   ├── config/          # Configuration (DB, logger)
│   ├── models/          # Modèles Sequelize
│   ├── controllers/     # Contrôleurs API
│   ├── routes/          # Routes Express
│   ├── middleware/      # Middleware (auth, RBAC)
│   ├── services/        # Services métier
│   ├── validators/      # Validation des données
│   ├── utils/           # Utilitaires
│   └── server.js        # Point d'entrée
├── migrations/          # Migrations DB (futures)
├── seeds/               # Seeds DB (futures)
├── tests/               # Tests (futurs)
├── logs/                # Fichiers de logs
├── .env                 # Variables d'environnement
└── package.json
```

## Sécurité

### RBAC + ABAC

Le système implémente:
- **RBAC** (Role-Based Access Control): Contrôle d'accès basé sur les rôles
- **ABAC** (Attribute-Based Access Control): Conditions supplémentaires (montants, sites, etc.)

### Rôles prédéfinis

- Administrateur Système
- Demandeur (DA)
- Approbateur N1/N2/N3
- Acheteur / Responsable Achats
- Magasinier Réception/Sortie
- Chef Magasin
- Commercial / Responsable Ventes
- Comptable Fournisseur/Client
- DAF / Contrôleur
- Directeur Général

### Principes de sécurité

- ✅ Séparation des tâches (même personne ne peut pas créer + approuver)
- ✅ Double validation pour opérations sensibles
- ✅ Journalisation complète (audit logs)
- ✅ Soft delete (pas de suppression physique)
- ✅ Mots de passe hashés (bcrypt)
- ✅ Tokens JWT avec expiration

## Scripts npm

```bash
npm run dev              # Démarrage en mode développement
npm start                # Démarrage en mode production
npm run db:migrate       # Exécuter les migrations (futur)
npm run db:seed          # Charger les données initiales (futur)
npm run db:reset         # Réinitialiser la DB (futur)
npm test                 # Lancer les tests (futur)
```

## Phase 1 - Fonctionnalités

✅ Architecture backend Express.js
✅ Configuration base de données PostgreSQL
✅ Système d'authentification JWT
✅ RBAC / ABAC middleware
✅ Modèles: User, Role, Permission
✅ Routes d'authentification
✅ Logging avec Winston
✅ Validation des données
✅ Schéma DB complet (users, roles, permissions, organization)

## Prochaines étapes

- Phase 2: Référentiels (Articles, Fournisseurs, Clients)
- Phase 3: Module Achats
- Phase 4: Module Stock
- Phase 5: Module Ventes
- Phase 6: Module Inventaires
- Phase 7: Dashboards & KPIs
- Phase 8: Frontend React

## Support

Pour toute question, consulter la documentation complète dans `/database/schema/` et le plan d'implémentation.
