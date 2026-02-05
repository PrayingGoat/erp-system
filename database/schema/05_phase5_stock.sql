-- =====================================================
-- PHASE 5: MODULE STOCK & INVENTAIRE
-- =====================================================

-- =====================================================
-- 1. NIVEAUX DE STOCK (Temps Réel)
-- =====================================================

-- Cette table maintient le stock actuel pour la performance
CREATE TABLE stock_levels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID NOT NULL REFERENCES sites(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    location_id UUID REFERENCES warehouse_locations(id),
    
    article_id UUID NOT NULL REFERENCES articles(id),
    
    -- Distinction par lot/série si nécessaire
    batch_number VARCHAR(100) DEFAULT NULL,
    serial_number VARCHAR(100) DEFAULT NULL,
    
    quantity_on_hand DECIMAL(15, 3) NOT NULL DEFAULT 0, -- Stock physique réel
    quantity_reserved DECIMAL(15, 3) NOT NULL DEFAULT 0, -- Stock réservé par commandes clients
    quantity_available DECIMAL(15, 3) GENERATED ALWAYS AS (quantity_on_hand - quantity_reserved) STORED, -- Stock dispo
    
    last_movement_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(warehouse_id, location_id, article_id, batch_number, serial_number)
);

-- =====================================================
-- 2. MOUVEMENTS DE STOCK (Journal)
-- =====================================================

CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) NOT NULL, -- Réf du mouvement (MVT-...)
    
    movement_type VARCHAR(50) NOT NULL, 
    -- TYPES:
    -- 'reception' (Entrée fournisseur)
    -- 'delivery' (Sortie client)
    -- 'transfer_in', 'transfer_out' (Transfert inter-dépôt)
    -- 'adjustment_pos', 'adjustment_neg' (Inventaire)
    -- 'return_in' (Retour client), 'return_out' (Retour fournisseur)
    
    movement_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Source du mouvement (Document parent)
    document_type VARCHAR(50), -- 'reception', 'delivery_note', 'inventory', 'transfer'
    document_id UUID,
    document_ref VARCHAR(100), -- Code visuel du document (ex: BR-2023-001)
    
    -- Localisation
    site_id UUID NOT NULL REFERENCES sites(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    location_id UUID REFERENCES warehouse_locations(id),
    
    -- Article
    article_id UUID NOT NULL REFERENCES articles(id),
    batch_number VARCHAR(100),
    serial_number VARCHAR(100),
    expiration_date DATE,
    
    -- Quantité (Positive pour Entrée, Négative pour Sortie)
    quantity DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    -- Valorisation (Important pour CUMP)
    unit_cost DECIMAL(15, 6), -- Coût unitaire de ce mouvement
    total_cost DECIMAL(15, 2), -- unit_cost * quantity
    
    previous_weighted_cost DECIMAL(15, 6), -- CUMP avant mouv
    new_weighted_cost DECIMAL(15, 6), -- CUMP après mouv (si entrée)
    
    created_by UUID REFERENCES users(id),
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. INVENTAIRES
-- =====================================================

CREATE TABLE inventories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- INV-2023-001
    
    site_id UUID NOT NULL REFERENCES sites(id),
    warehouse_id UUID REFERENCES warehouses(id),
    
    type VARCHAR(50) DEFAULT 'annual', -- annual, rotating, spot
    status VARCHAR(50) DEFAULT 'draft', -- draft, in_progress, validated, adjusted
    
    start_date DATE,
    end_date DATE,
    
    description TEXT,
    
    created_by UUID REFERENCES users(id),
    validated_by UUID REFERENCES users(id),
    validated_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventory_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_id UUID NOT NULL REFERENCES inventories(id) ON DELETE CASCADE,
    
    article_id UUID NOT NULL REFERENCES articles(id),
    location_id UUID REFERENCES warehouse_locations(id),
    batch_number VARCHAR(100),
    serial_number VARCHAR(100),
    
    quantity_expected DECIMAL(15, 3), -- Stock théorique (figé au début)
    quantity_counted DECIMAL(15, 3), -- Stock compté
    
    difference DECIMAL(15, 3) GENERATED ALWAYS AS (quantity_counted - quantity_expected) STORED,
    
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4. TRIGGERS & INDEX
-- =====================================================

CREATE TRIGGER update_stock_levels_updated_at BEFORE UPDATE ON stock_levels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inventories_updated_at BEFORE UPDATE ON inventories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_stock_levels_article ON stock_levels(article_id);
CREATE INDEX idx_stock_levels_warehouse ON stock_levels(warehouse_id);
CREATE INDEX idx_stock_movements_article ON stock_movements(article_id);
CREATE INDEX idx_stock_movements_date ON stock_movements(movement_date);
