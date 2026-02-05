-- =====================================================
-- PHASE 6: MODULE VENTES
-- =====================================================

-- =====================================================
-- 1. DEVIS (QUOTES)
-- =====================================================

CREATE TABLE quotes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- DEV-2023-001
    
    customer_id UUID NOT NULL REFERENCES customers(id),
    site_id UUID NOT NULL REFERENCES sites(id),
    salesperson_id UUID REFERENCES users(id), -- Commercial
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, sent, accepted, rejected, expired, converted
    
    date DATE DEFAULT CURRENT_DATE,
    valid_until DATE,
    
    currency_id UUID NOT NULL REFERENCES currencies(id),
    exchange_rate DECIMAL(15, 6) DEFAULT 1.0,
    
    subtotal_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE quote_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_id UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
    
    article_id UUID REFERENCES articles(id),
    description VARCHAR(255) NOT NULL,
    
    quantity DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    unit_price DECIMAL(15, 6) NOT NULL, -- Prix de vente
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    tax_id UUID REFERENCES taxes(id),
    
    total_price_net DECIMAL(15, 2) NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. COMMANDES CLIENTS (SALES ORDERS)
-- =====================================================

CREATE TABLE sales_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- BC-CLI-2023-001
    
    customer_id UUID NOT NULL REFERENCES customers(id),
    site_id UUID NOT NULL REFERENCES sites(id),
    salesperson_id UUID REFERENCES users(id),
    
    quote_id UUID REFERENCES quotes(id), -- Origine (Devis)
    customer_ref VARCHAR(100), -- Numéro de commande du client
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, confirmed, processing, shipped, delivered, invoiced, cancelled
    
    order_date DATE DEFAULT CURRENT_DATE,
    delivery_date_requested DATE,
    
    payment_term_id UUID REFERENCES payment_terms(id),
    currency_id UUID NOT NULL REFERENCES currencies(id),
    exchange_rate DECIMAL(15, 6) DEFAULT 1.0,
    
    subtotal_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    
    shipping_address TEXT,
    billing_address TEXT,
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE sales_order_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
    
    quote_line_id UUID REFERENCES quote_lines(id),
    article_id UUID REFERENCES articles(id),
    description VARCHAR(255) NOT NULL,
    
    quantity DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    unit_price DECIMAL(15, 6) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    tax_id UUID REFERENCES taxes(id),
    
    total_price_net DECIMAL(15, 2) NOT NULL,
    
    quantity_shipped DECIMAL(15, 3) DEFAULT 0, -- Avancement livraison
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. BONS DE LIVRAISON (DELIVERIES)
-- =====================================================

CREATE TABLE deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- BL-2023-001
    
    order_id UUID NOT NULL REFERENCES sales_orders(id),
    customer_id UUID REFERENCES customers(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id), -- D'oÃ¹ part la marchandise
    
    shipper_id UUID REFERENCES users(id), -- Magasinier expÃ©diteur
    delivery_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, validated (shipped)
    
    tracking_number VARCHAR(100),
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE delivery_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    delivery_id UUID NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
    
    order_line_id UUID NOT NULL REFERENCES sales_order_lines(id),
    article_id UUID NOT NULL REFERENCES articles(id),
    
    quantity_delivered DECIMAL(15, 3) NOT NULL,
    unit_id UUID REFERENCES units(id),
    
    -- Traçabilité sortante (quel lot on expédie)
    location_id UUID REFERENCES warehouse_locations(id),
    batch_number VARCHAR(100),
    serial_number VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4. TRIGGERS
-- =====================================================

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON quotes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sales_orders_updated_at BEFORE UPDATE ON sales_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_deliveries_updated_at BEFORE UPDATE ON deliveries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 5. INDEX
-- =====================================================

CREATE INDEX idx_quotes_customer ON quotes(customer_id);
CREATE INDEX idx_sales_orders_customer ON sales_orders(customer_id);
CREATE INDEX idx_sales_orders_status ON sales_orders(status);
CREATE INDEX idx_deliveries_order ON deliveries(order_id);
