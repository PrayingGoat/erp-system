-- Migration: Add permissions and roleLabel columns to users table
-- Phase 2: Account-based permission system

-- Add permissions column (JSONB)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS permissions JSONB DEFAULT '{}'::jsonb;

-- Add roleLabel column
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS role_label VARCHAR(100);

-- Add comment to describe the new columns
COMMENT ON COLUMN users.permissions IS 'User-specific permissions: { module: { actions: [...], restrictions: {...} } }';
COMMENT ON COLUMN users.role_label IS 'Display label for UI (Acheteur, Magasinier, Commercial, etc.)';

-- Update roleCode comment to indicate it's legacy
COMMENT ON COLUMN users.role_code IS 'LEGACY: Old role code (kept for migration)';

PRINT 'Migration completed: Added permissions and role_label columns to users table';
