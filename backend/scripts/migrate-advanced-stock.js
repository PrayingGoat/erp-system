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
        console.log('🔄 Démarrage de la migration Stock Avancé : Création des tables Lots et Périodes...');

        // 1. Table Stock Batches (Lots)
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS stock_batches (
                id UUID PRIMARY KEY,
                batch_number VARCHAR(100) NOT NULL,
                article_id UUID NOT NULL REFERENCES articles(id),
                production_date DATE,
                expiry_date DATE,
                best_before_date DATE,
                status VARCHAR(20) DEFAULT 'available',
                notes TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(batch_number, article_id)
            );
        `);
        console.log('✅ Table stock_batches créée.');

        // 2. Table Stock Periods (Clôtures)
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS stock_periods (
                id UUID PRIMARY KEY,
                month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
                year INTEGER NOT NULL,
                status VARCHAR(20) DEFAULT 'open',
                closed_at TIMESTAMP WITH TIME ZONE,
                closed_by UUID REFERENCES users(id),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(month, year)
            );
        `);
        console.log('✅ Table stock_periods créée.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur de migration Stock Avancé:', error);
        process.exit(1);
    }
}

migrate();
