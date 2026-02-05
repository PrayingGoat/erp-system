-- ============================================
-- MIGRATION VERS NOUVEAU SYSTÈME DE SÉCURITÉ RBAC/ABAC
-- ============================================
-- Date: 2026-01-24
-- Description: Migration du système de rôles en BDD vers rôles codés en dur
--              Ajout des tables pour délégations, audit, validation, organisation
-- ============================================

BEGIN;

-- ============================================
-- 0. NETTOYAGE PRÉALABLE (RESET)
-- ============================================

ALTER TABLE users DROP COLUMN IF EXISTS role_code CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS site_id CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS department_id CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS manager_id CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS attributes CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS is_locked_out CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS failed_login_attempts CASCADE;

DROP TABLE IF EXISTS validation_requests CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS delegations CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS sites CASCADE;

-- ============================================
-- 1. CRÉATION DES TABLES D'ORGANISATION
-- ============================================

-- Table Sites
CREATE TABLE IF NOT EXISTS sites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('depot', 'usine', 'magasin', 'bureau', 'entrepot')),
    address TEXT,
    city VARCHAR(100),
    region VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Madagascar',
    manager_id UUID REFERENCES users(id),
    phone VARCHAR(20),
    email VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    attributes JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sites_code ON sites(code);
CREATE INDEX IF NOT EXISTS idx_sites_type ON sites(type);
CREATE INDEX IF NOT EXISTS idx_sites_region ON sites(region);
CREATE INDEX IF NOT EXISTS idx_sites_is_active ON sites(is_active);

-- Table Departments
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('achats', 'ventes', 'magasin', 'finance', 'direction', 'production', 'rh', 'it', 'qualite')),
    description TEXT,
    manager_id UUID REFERENCES users(id),
    parent_department_id UUID REFERENCES departments(id),
    cost_center VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    attributes JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_departments_code ON departments(code);
CREATE INDEX IF NOT EXISTS idx_departments_type ON departments(type);
CREATE INDEX IF NOT EXISTS idx_departments_manager ON departments(manager_id);
CREATE INDEX IF NOT EXISTS idx_departments_parent ON departments(parent_department_id);
CREATE INDEX IF NOT EXISTS idx_departments_is_active ON departments(is_active);

-- ============================================
-- 2. MODIFICATION TABLE USERS
-- ============================================

-- Ajouter les nouvelles colonnes pour le nouveau système de sécurité
ALTER TABLE users ADD COLUMN IF NOT EXISTS role_code VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS site_id UUID REFERENCES sites(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES departments(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS manager_id UUID REFERENCES users(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS attributes JSONB DEFAULT '{}'::jsonb;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_locked_out BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0;

-- Créer les index pour performance
CREATE INDEX IF NOT EXISTS idx_users_role_code ON users(role_code);
CREATE INDEX IF NOT EXISTS idx_users_site_id ON users(site_id);
CREATE INDEX IF NOT EXISTS idx_users_department_id ON users(department_id);
CREATE INDEX IF NOT EXISTS idx_users_manager_id ON users(manager_id);
CREATE INDEX IF NOT EXISTS idx_users_is_locked_out ON users(is_locked_out);

-- ============================================
-- 3. CRÉATION DES TABLES DE SÉCURITÉ
-- ============================================

-- Table Delegations
CREATE TABLE IF NOT EXISTS delegations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_user_id UUID NOT NULL REFERENCES users(id),
    to_user_id UUID NOT NULL REFERENCES users(id),
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    restrictions JSONB DEFAULT '{}'::jsonb,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    justification TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_by UUID NOT NULL REFERENCES users(id),
    revoked_at TIMESTAMP,
    revoked_by UUID REFERENCES users(id),
    revoke_reason TEXT,
    usage_count INTEGER DEFAULT 0,
    last_used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_delegations_from_user ON delegations(from_user_id);
CREATE INDEX IF NOT EXISTS idx_delegations_to_user ON delegations(to_user_id);
CREATE INDEX IF NOT EXISTS idx_delegations_is_active ON delegations(is_active);
CREATE INDEX IF NOT EXISTS idx_delegations_dates ON delegations(start_date, end_date);

-- Table Audit Logs (IMMUABLE)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    user_email VARCHAR(255),
    role_code VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    resource_id UUID,
    resource_identifier VARCHAR(100),
    changes JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    ip_address VARCHAR(45),
    user_agent TEXT,
    delegation_id UUID REFERENCES delegations(id),
    status VARCHAR(20) DEFAULT 'success' CHECK (status IN ('success', 'failure', 'pending')),
    error_message TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_resource ON audit_logs(resource, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_role_code ON audit_logs(role_code);
CREATE INDEX IF NOT EXISTS idx_audit_resource_lookup ON audit_logs(resource, resource_id, timestamp);

-- Table Validation Requests
CREATE TABLE IF NOT EXISTS validation_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_type VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    resource_id UUID,
    requested_by UUID NOT NULL REFERENCES users(id),
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    validated_by UUID REFERENCES users(id),
    validated_at TIMESTAMP,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    context JSONB DEFAULT '{}'::jsonb,
    requester_comment TEXT,
    validator_comment TEXT,
    expires_at TIMESTAMP,
    allowed_validators JSONB DEFAULT '[]'::jsonb,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    notifications_sent INTEGER DEFAULT 0,
    last_notification_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_validation_requested_by ON validation_requests(requested_by);
CREATE INDEX IF NOT EXISTS idx_validation_validated_by ON validation_requests(validated_by);
CREATE INDEX IF NOT EXISTS idx_validation_status ON validation_requests(status);
CREATE INDEX IF NOT EXISTS idx_validation_operation_type ON validation_requests(operation_type);
CREATE INDEX IF NOT EXISTS idx_validation_resource ON validation_requests(resource, resource_id);
CREATE INDEX IF NOT EXISTS idx_pending_validations ON validation_requests(status, expires_at);

-- ============================================
-- 4. DONNÉES INITIALES
-- ============================================

-- Insérer des départements par défaut
INSERT INTO departments (code, name, type) VALUES
    ('ACH', 'Achats', 'achats'),
    ('VEN', 'Ventes', 'ventes'),
    ('MAG', 'Magasin', 'magasin'),
    ('FIN', 'Finance', 'finance'),
    ('DIR', 'Direction', 'direction')
ON CONFLICT (code) DO NOTHING;

-- Assigner le rôle ADMIN_SYSTEM à l'utilisateur admin existant
UPDATE users 
SET role_code = 'ADMIN_SYSTEM'
WHERE email = 'admin@erp.com' AND role_code IS NULL;

-- ============================================
-- 5. COMMENTAIRES POUR DOCUMENTATION
-- ============================================

COMMENT ON TABLE sites IS 'Sites/Dépôts pour filtrage ABAC géographique';
COMMENT ON TABLE departments IS 'Départements/Services pour filtrage ABAC organisationnel';
COMMENT ON TABLE delegations IS 'Délégations temporaires de permissions avec expiration automatique';
COMMENT ON TABLE audit_logs IS 'Journal d''audit IMMUABLE - Aucune modification/suppression autorisée';
COMMENT ON TABLE validation_requests IS 'Demandes de double validation pour opérations sensibles';

COMMENT ON COLUMN users.role_code IS 'Code du rôle (référence à roles.config.js)';
COMMENT ON COLUMN users.site_id IS 'Site d''affectation pour filtrage ABAC';
COMMENT ON COLUMN users.department_id IS 'Département pour filtrage ABAC';
COMMENT ON COLUMN users.manager_id IS 'Manager hiérarchique';
COMMENT ON COLUMN users.attributes IS 'Attributs ABAC supplémentaires (région, familles autorisées, etc.)';
COMMENT ON COLUMN users.is_locked_out IS 'Compte verrouillé';
COMMENT ON COLUMN users.failed_login_attempts IS 'Nombre de tentatives de connexion échouées';

COMMIT;

-- ============================================
-- NOTES IMPORTANTES
-- ============================================
-- 1. Les tables 'permissions', 'role_permissions', 'user_roles' de l'ancien
--    système peuvent être conservées pour historique ou supprimées.
-- 2. La table 'audit_logs' est APPEND-ONLY - configurer des triggers si besoin
--    pour empêcher UPDATE/DELETE au niveau base de données.
-- 3. Exécuter un job CRON pour nettoyer les délégations expirées:
--    UPDATE delegations SET is_active = false WHERE end_date < NOW() AND is_active = true
-- 4. Exécuter un job CRON pour marquer les validation_requests expirées:
--    UPDATE validation_requests SET status = 'expired' WHERE status = 'pending' AND expires_at < NOW()
