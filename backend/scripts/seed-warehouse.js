const { Warehouse, sequelize } = require('../src/models');
const logger = require('../src/config/logger');

async function checkAndSeedWarehouse() {
    try {
        const count = await Warehouse.count();
        if (count === 0) {
            logger.info('No warehouses found. Seeding default warehouse...');

            // Need a site first
            const [site] = await sequelize.query("SELECT id FROM sites LIMIT 1");
            let siteId;

            if (site && site[0]) {
                siteId = site[0].id;
            } else {
                // Create default entity and site if missing (should exist from seed, but to be safe)
                // Assuming entity exists or I can just insert one
                const [entity] = await sequelize.query("INSERT INTO entities (name, legal_name, tax_id) VALUES ('Default Entity', 'Default Legal', '000') RETURNING id");
                const entityId = entity[0].id;

                const [newSite] = await sequelize.query(`INSERT INTO sites (entity_id, code, name) VALUES ('${entityId}', 'SITE-001', 'Siège') RETURNING id`);
                siteId = newSite[0].id;
            }

            await Warehouse.create({
                siteId: siteId,
                code: 'ENT-PRINCIPAL',
                name: 'Entrepôt Principal',
                type: 'central',
                isActive: true
            });
            logger.info('Default warehouse created: ENT-PRINCIPAL');
        } else {
            logger.info('Warehouses already exist.');
        }
    } catch (error) {
        console.error('Error checking/seeding warehouse:', error);
    } finally {
        // await sequelize.close(); // Don't close if keeping connection open for other scripts
    }
}

// Allow running directly
if (require.main === module) {
    checkAndSeedWarehouse();
}

module.exports = checkAndSeedWarehouse;
