-- Fix: Create warehouses table if it doesn't exist

CREATE TABLE IF NOT EXISTS warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID NOT NULL REFERENCES sites(id),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50), -- central, regional, retail
    manager_id UUID REFERENCES users(id),
    address TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Index
CREATE INDEX IF NOT EXISTS idx_warehouses_site ON warehouses(site_id);

-- Trigger for updated_at (assuming function update_updated_at_column exists, which it should from phase 1)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_warehouses_updated_at') THEN
        CREATE TRIGGER update_warehouses_updated_at 
        BEFORE UPDATE ON warehouses 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END
$$;
