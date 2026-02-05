-- =====================================================
-- FORCE RECREATION ADMIN USER (Reset Total)
-- =====================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
DECLARE
    v_entity_id UUID;
    v_site_id UUID;
    v_role_id UUID;
    v_user_id UUID;
BEGIN
    -- 1. ENTITY
    SELECT id INTO v_entity_id FROM entities WHERE code = 'COMP';
    IF v_entity_id IS NULL THEN
        v_entity_id := uuid_generate_v4();
        INSERT INTO entities (id, name, code, is_active) VALUES (v_entity_id, 'MyCompany', 'COMP', true);
    END IF;

    -- 2. SITE
    SELECT id INTO v_site_id FROM sites WHERE code = 'HQ';
    IF v_site_id IS NULL THEN
        v_site_id := uuid_generate_v4();
        INSERT INTO sites (id, entity_id, name, code, is_active) VALUES (v_site_id, v_entity_id, 'Headquarters', 'HQ', true);
    END IF;

    -- 3. CLEANUP OLD USER
    DELETE FROM user_roles WHERE user_id IN (SELECT id FROM users WHERE email = 'admin@company.com');
    DELETE FROM users WHERE email = 'admin@company.com';

    -- 4. CREATE USER
    v_user_id := uuid_generate_v4();
    INSERT INTO users (id, first_name, last_name, email, password_hash, is_active, site_id)
    VALUES (
        v_user_id, 
        'Admin', 
        'System', 
        'admin@company.com', 
        '$2a$10$69Mex/RLAxlJyoResS1EU.lI7vXOMHlfzReaYvioASN5Ht6Zhssxy', 
        true, 
        v_site_id
    );

    -- 5. ASSIGN ROLE
    SELECT id INTO v_role_id FROM roles WHERE code = 'ADMIN_SYSTEM';
    IF v_role_id IS NOT NULL THEN
        INSERT INTO user_roles (user_id, role_id) VALUES (v_user_id, v_role_id);
    END IF;

END $$;
