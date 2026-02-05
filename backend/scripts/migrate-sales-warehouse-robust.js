const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, // Fixed: according to .env file
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false
    }
);

async function migrate() {
    try {
        console.log('🔄 Démarrage de la migration robuste : Ajout de warehouse_id à sales_order_lines...');

        // 1. Ajouter la colonne warehouse_id
        await sequelize.query(`
            ALTER TABLE sales_order_lines 
            ADD COLUMN IF NOT EXISTS warehouse_id UUID;
        `);

        console.log('✅ Colonne warehouse_id ajoutée avec succès.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur de migration:', error);
        process.exit(1);
    }
}

migrate();
