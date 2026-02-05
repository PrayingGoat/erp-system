-- =====================================================
-- CRÉATION UTILISATEUR ADMIN
-- =====================================================

DO $$
DECLARE
    v_entity_id UUID;
    v_site_id UUID;
    v_role_id UUID;
    v_user_id UUID := uuid_generate_v4();
BEGIN
    -- 1. Ensure Entity
    SELECT id INTO v_entity_id FROM entities WHERE code = 'COMP' LIMIT 1;
    IF v_entity_id IS NULL THEN
        v_entity_id := uuid_generate_v4();
        INSERT INTO entities (id, name, code, is_active) VALUES (v_entity_id, 'MyCompany', 'COMP', true);
    END IF;

    -- 2. Ensure Site
    SELECT id INTO v_site_id FROM sites WHERE code = 'HQ' LIMIT 1;
    IF v_site_id IS NULL THEN
        v_site_id := uuid_generate_v4();
        INSERT INTO sites (id, entity_id, name, code, is_active) VALUES (v_site_id, v_entity_id, 'Headquarters', 'HQ', true);
    END IF;

    -- 3. Get Role
    SELECT id INTO v_role_id FROM roles WHERE code = 'ADMIN_SYSTEM' LIMIT 1;
    
    -- 4. Create User if not exists
    IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@company.com') THEN
        INSERT INTO users (id, first_name, last_name, email, password_hash, is_active, site_id)
        VALUES (v_user_id, 'Admin', 'System', 'admin@company.com', '$2a$10$VXaPP1Temy6zftdWLzdQtOQJeRtuyexYl0y5HO6YDTFra.10nX./q', true, v_site_id);
    
        -- 5. Assign Role
        IF v_role_id IS NOT NULL THEN
            INSERT INTO user_roles (user_id, role_id) VALUES (v_user_id, v_role_id);
        END IF;
    END IF;
END $$;
