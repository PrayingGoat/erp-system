-- =====================================================
-- PHASE 4: MODULE ACHATS
-- =====================================================

-- =====================================================
-- 1. DEMANDES D'ACHAT (DA)
-- =====================================================

CREATE TABLE purchase_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- DA-2023-0001
    
    requester_id UUID NOT NULL REFERENCES users(id),
    department_id UUID REFERENCES departments(id),
    site_id UUID NOT NULL REFERENCES sites(id),
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, pending_approval, approved, rejected, ordered, partial, closed
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
    
    description TEXT,
    justification TEXT,
    desired_delivery_date DATE,
    
    total_amount_estimated DECIMAL(15, 2),
    currency_id UUID REFERENCES currencies(id),
    
    approval_date TIMESTAMP,
    approver_id UUID REFERENCES users(id),
    rejection_reason TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Lignes de DA
CREATE TABLE purchase_request_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE,
    
    article_id UUID REFERENCES articles(id),
    description VARCHAR(255) NOT NULL, -- Libellé (copié de l'article ou saisie libre)
    
    quantity_requested DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    estimated_unit_price DECIMAL(15, 6),
    
    quantity_ordered DECIMAL(15, 3) DEFAULT 0, -- Qté transformée en BC
    status VARCHAR(50) DEFAULT 'pending', -- pending, ordered, closed
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. BONS DE COMMANDE (BC)
-- =====================================================

CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- BC-2023-0001
    
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    site_id UUID NOT NULL REFERENCES sites(id),
    buyer_id UUID NOT NULL REFERENCES users(id), -- L'acheteur responsable
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, sent, ack (accusé réception), partial_receipt, received, closed, cancelled
    
    order_date DATE DEFAULT CURRENT_DATE,
    expected_delivery_date DATE,
    
    payment_term_id UUID REFERENCES payment_terms(id),
    currency_id UUID NOT NULL REFERENCES currencies(id),
    exchange_rate DECIMAL(15, 6) DEFAULT 1.0,
    
    subtotal_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    
    notes TEXT,
    supplier_order_ref VARCHAR(100), -- Réf commande chez le fournisseur
    
    approved_at TIMESTAMP,
    approved_by UUID REFERENCES users(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Lignes de BC
CREATE TABLE purchase_order_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    
    -- Lien optionnel vers la ligne de DA source
    request_line_id UUID REFERENCES purchase_request_lines(id),
    
    article_id UUID REFERENCES articles(id),
    description VARCHAR(255) NOT NULL,
    
    quantity DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    unit_price DECIMAL(15, 6) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    tax_id UUID REFERENCES taxes(id),
    
    total_price_net DECIMAL(15, 2) NOT NULL, -- (Qté * PU * (1-Remise))
    
    quantity_received DECIMAL(15, 3) DEFAULT 0, -- Mise à jour par les réceptions
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. RÉCEPTIONS (BR)
-- =====================================================

CREATE TABLE receptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- BR-2023-0001
    
    order_id UUID REFERENCES purchase_orders(id), -- Peut être une réception sans commande (ex: retour)
    supplier_id UUID REFERENCES suppliers(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    
    receiver_id UUID NOT NULL REFERENCES users(id), -- Magasinier
    reception_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, validated
    
    supplier_delivery_note VARCHAR(100), -- BL Fournisseur
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE reception_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reception_id UUID NOT NULL REFERENCES receptions(id) ON DELETE CASCADE,
    
    order_line_id UUID REFERENCES purchase_order_lines(id),
    article_id UUID NOT NULL REFERENCES articles(id),
    
    quantity_received DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    batch_number VARCHAR(100), -- Numéro de lot
    serial_number VARCHAR(100), -- Numéro de série
    expiration_date DATE, -- DLUO/DLC
    
    location_id UUID REFERENCES warehouse_locations(id), -- Emplacement de stockage
    
    quality_status VARCHAR(50) DEFAULT 'good', -- good, damaged, quarantine
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4. TRIGGERS
-- =====================================================

CREATE TRIGGER update_purchase_requests_updated_at BEFORE UPDATE ON purchase_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_request_lines_updated_at BEFORE UPDATE ON purchase_request_lines FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_order_lines_updated_at BEFORE UPDATE ON purchase_order_lines FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_receptions_updated_at BEFORE UPDATE ON receptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reception_lines_updated_at BEFORE UPDATE ON reception_lines FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 5. INDEX
-- =====================================================

CREATE INDEX idx_purchase_requests_status ON purchase_requests(status);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_receptions_order ON receptions(order_id);
