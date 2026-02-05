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
        console.log('🔄 Ajout de batch_number aux lignes de commande...');
        await sequelize.query(`
            ALTER TABLE sales_order_lines ADD COLUMN IF NOT EXISTS batch_number VARCHAR(100);
        `);
        console.log('✅ Colonne ajoutée.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur:', error);
        process.exit(1);
    }
}

migrate();
