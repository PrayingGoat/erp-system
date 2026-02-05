const { sequelize } = require('../src/models');
const logger = require('../config/logger');

async function migrate() {
    try {
        console.log('🔄 Démarrage de la migration : Ajout de warehouse_id à sales_order_lines...');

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
