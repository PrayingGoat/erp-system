-- =====================================================
-- PHASE 3: RÉFÉRENTIELS (Articles, Tiers)
-- =====================================================

-- =====================================================
-- 1. MODULE FOURNISSEURS
-- =====================================================

CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    tax_id VARCHAR(50), -- NIF/STAT
    payment_term_id UUID REFERENCES payment_terms(id),
    currency_id UUID REFERENCES currencies(id),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    phone VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    rating INTEGER DEFAULT 0, -- Note d'évaluation interne 0-5
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE supplier_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    position VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- =====================================================
-- 2. MODULE CLIENTS
-- =====================================================

CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    tax_id VARCHAR(50),
    payment_term_id UUID REFERENCES payment_terms(id),
    currency_id UUID REFERENCES currencies(id),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    phone VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(255),
    credit_limit DECIMAL(15, 2) DEFAULT 0,
    current_balance DECIMAL(15, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE customer_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    position VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- =====================================================
-- 3. MODULE ARTICLES
-- =====================================================

CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Classification
    category_id UUID REFERENCES categories(id),
    type VARCHAR(50) NOT NULL DEFAULT 'stock', -- stock, service, consummable
    
    -- Unités
    base_unit_id UUID NOT NULL REFERENCES units(id),
    purchase_unit_id UUID REFERENCES units(id),
    sales_unit_id UUID REFERENCES units(id),
    
    -- Valorisation & Prix
    cost_method VARCHAR(20) DEFAULT 'FIFO', -- FIFO, CUMP
    standard_cost DECIMAL(15, 6) DEFAULT 0, -- Coût standard indicatif
    average_cost DECIMAL(15, 6) DEFAULT 0, -- CUMP calculé
    base_price DECIMAL(15, 6) DEFAULT 0, -- Prix de vente de base
    tax_id UUID REFERENCES taxes(id), -- Taxe par défaut (TVA)
    
    -- Gestion Stock
    min_stock_level DECIMAL(15, 3) DEFAULT 0,
    max_stock_level DECIMAL(15, 3),
    reorder_point DECIMAL(15, 3) DEFAULT 0,
    
    -- Traçabilité
    manage_batch BOOLEAN DEFAULT false, -- Gestion par lot
    manage_serial BOOLEAN DEFAULT false, -- Gestion par numéro de série
    manage_expiration BOOLEAN DEFAULT false, -- Gestion DLUO/DLC
    
    -- Dimensions (Optionnel pour logistique)
    weight DECIMAL(10, 3),
    volume DECIMAL(10, 3),
    
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Association Articles-Fournisseurs (Référencement & Prix d'achat)
CREATE TABLE article_suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    supplier_ref VARCHAR(100), -- Réf chez le fournisseur
    purchase_price DECIMAL(15, 6) NOT NULL,
    currency_id UUID REFERENCES currencies(id),
    is_preferred BOOLEAN DEFAULT false,
    lead_time_days INTEGER, -- Délai d'approvisionnement
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(article_id, supplier_id)
);

-- =====================================================
-- 4. TRIGGERS UPDATED_AT
-- =====================================================

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_supplier_contacts_updated_at BEFORE UPDATE ON supplier_contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_contacts_updated_at BEFORE UPDATE ON customer_contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON articles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_article_suppliers_updated_at BEFORE UPDATE ON article_suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 5. INDEX
-- =====================================================

CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_articles_name ON articles(name);
CREATE INDEX idx_articles_category ON articles(category_id);
CREATE INDEX idx_article_suppliers_article ON article_suppliers(article_id);
