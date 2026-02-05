const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false
    }
);

async function migrate() {
    try {
        console.log('🔄 Démarrage de la migration Finance : Création des tables factures...');

        // 1. Table Invoices
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS invoices (
                id UUID PRIMARY KEY,
                code VARCHAR(50) NOT NULL UNIQUE,
                invoice_date DATE NOT NULL,
                due_date DATE,
                status VARCHAR(50) DEFAULT 'draft',
                invoice_type VARCHAR(20) NOT NULL DEFAULT 'customer',
                customer_id UUID REFERENCES customers(id),
                supplier_id UUID REFERENCES suppliers(id),
                sale_order_id UUID REFERENCES sales_orders(id),
                purchase_order_id UUID REFERENCES purchase_orders(id),
                site_id UUID NOT NULL REFERENCES sites(id),
                currency_id UUID NOT NULL REFERENCES currencies(id),
                subtotal_amount DECIMAL(15, 2) DEFAULT 0,
                tax_amount DECIMAL(15, 2) DEFAULT 0,
                discount_amount DECIMAL(15, 2) DEFAULT 0,
                total_amount DECIMAL(15, 2) DEFAULT 0,
                paid_amount DECIMAL(15, 2) DEFAULT 0,
                notes TEXT,
                created_by UUID REFERENCES users(id),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                deleted_at TIMESTAMP WITH TIME ZONE
            );
        `);
        console.log('✅ Table invoices créée.');

        // 2. Table Invoice Lines
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS invoice_lines (
                id UUID PRIMARY KEY,
                invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
                article_id UUID REFERENCES articles(id),
                description VARCHAR(255) NOT NULL,
                quantity DECIMAL(15, 3) NOT NULL,
                unit_id UUID REFERENCES units(id),
                unit_price DECIMAL(15, 6) NOT NULL,
                discount_percent DECIMAL(5, 2) DEFAULT 0,
                tax_id UUID REFERENCES taxes(id),
                tax_amount DECIMAL(15, 2) DEFAULT 0,
                total_price_net DECIMAL(15, 2) NOT NULL,
                total_price_ttc DECIMAL(15, 2),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('✅ Table invoice_lines créée.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur de migration Finance:', error);
        process.exit(1);
    }
}

migrate();
