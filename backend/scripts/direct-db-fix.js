const { sequelize } = require('../src/models');
// const logger = require('../src/config/logger');

async function checkAndFix() {
    try {
        console.log('Checking database integrity...');

        // 1. Check if warehoues table exists
        const [results] = await sequelize.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'warehouses'
            );
        `);

        const exists = results[0].exists;
        console.log('Warehouses table exists:', exists);

        if (!exists) {
            console.log('Creating warehouses table...');
            await sequelize.query(`
                CREATE TABLE IF NOT EXISTS warehouses (
                    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                    site_id UUID NOT NULL REFERENCES sites(id),
                    code VARCHAR(50) UNIQUE NOT NULL,
                    name VARCHAR(200) NOT NULL,
                    type VARCHAR(50),
                    manager_id UUID REFERENCES users(id),
                    address TEXT,
                    is_active BOOLEAN DEFAULT true,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    deleted_at TIMESTAMP NULL
                );
                
                CREATE INDEX IF NOT EXISTS idx_warehouses_site ON warehouses(site_id);
            `);
            console.log('Warehouses table created successfully.');
        }

        // 2. Check and Seed Default Warehouse
        const [warehouses] = await sequelize.query("SELECT count(*) as count FROM warehouses");
        console.log('Warehouse count:', warehouses[0].count);

        if (parseInt(warehouses[0].count) === 0) {
            console.log('Seeding default warehouse...');

            // Get a site
            let [sites] = await sequelize.query("SELECT id FROM sites LIMIT 1");
            let siteId;

            if (sites.length > 0) {
                siteId = sites[0].id;
            } else {
                console.log('Creating default site...');
                // Create default entity if needed
                const [entities] = await sequelize.query("SELECT id FROM entities LIMIT 1");
                let entityId;
                if (entities.length > 0) {
                    entityId = entities[0].id;
                } else {
                    const [newEntity] = await sequelize.query("INSERT INTO entities (name, legal_name, tax_id) VALUES ('Default Entity', 'Default Legal', '000') RETURNING id");
                    entityId = newEntity[0].id;
                }

                const [newSite] = await sequelize.query(`INSERT INTO sites (entity_id, code, name) VALUES ('${entityId}', 'SITE-001', 'Siège') RETURNING id`);
                siteId = newSite[0].id;
            }

            await sequelize.query(`
                INSERT INTO warehouses (site_id, code, name, type, is_active)
                VALUES ('${siteId}', 'ENT-PRINCIPAL', 'Entrepôt Principal', 'central', true)
            `);
            console.log('Default warehouse seeded.');
        } else {
            console.log('Warehouses already exist. Skipping seed.');
        }

    } catch (error) {
        console.error('Error during check/fix:', error);
    } finally {
        await sequelize.close();
    }
}

if (require.main === module) {
    checkAndFix();
}
