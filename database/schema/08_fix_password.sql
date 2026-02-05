-- =====================================================
-- FIX PASSWORD ADMIN
-- =====================================================

-- 1. Nettoyer l'email (au cas où espaces parasites)
UPDATE users 
SET email = TRIM(email)
WHERE email LIKE '%company.com%';

-- 2. Mise à jour forcée du mot de passe
-- Hash pour 'password123'
UPDATE users 
SET 
    password_hash = '$2a$10$69Mex/RLAxlJyoResS1EU.lI7vXOMHlfzReaYvioASN5Ht6Zhssxy',
    is_active = true,
    deleted_at = NULL
WHERE email = 'admin@company.com';
