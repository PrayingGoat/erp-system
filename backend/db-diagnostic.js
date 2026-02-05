const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

console.log('Starting DB Diagnostic...');
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_HOST:', process.env.DB_HOST);

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'postgres',
        logging: console.log
    }
);

async function check() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const [results] = await sequelize.query("SELECT to_regclass('public.warehouses')");
        console.log('Table check result:', results);

        if (!results[0].to_regclass) {
            console.log('Warehouses table MISSING. Creating it...');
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
            `);
            console.log('Table created.');
        } else {
            console.log('Warehouses table EXISTS.');
        }

        const [sites] = await sequelize.query("SELECT * FROM sites");
        console.log('Sites found:', sites.length);
        if (sites.length > 0) {
            console.log('First site ID:', sites[0].id);
        } else {
            console.log('NO SITES FOUND. Creating default Entity and Site...');

            // Check/Create Entity
            let [entities] = await sequelize.query("SELECT id FROM entities LIMIT 1");
            let entityId;
            if (entities.length > 0) {
                entityId = entities[0].id;
                console.log('Entity found:', entityId);
            } else {
                const [newEntity] = await sequelize.query("INSERT INTO entities (name, legal_name, tax_id) VALUES ('Default Entity', 'Default Legal', '000') RETURNING id");
                entityId = newEntity[0].id;
                console.log('Created Default Entity:', entityId);
            }

            // Create Site
            const [newSite] = await sequelize.query(`INSERT INTO sites (entity_id, code, name) VALUES ('${entityId}', 'SITE-001', 'Siège') RETURNING id`);
            console.log('Created Default Site:', newSite[0].id);
        }

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

check();
