const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const config = require('../src/config/database')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    {
        host: config.host,
        port: config.port,
        dialect: config.dialect,
        logging: console.log
    }
);

async function seedDefaultUnit() {
    try {
        await sequelize.authenticate();
        console.log('✓ Database connected.');

        // Raw SQL insert to avoid model issues
        // Check if exists first
        const [results] = await sequelize.query("SELECT id FROM units WHERE code = 'UNIT'");

        if (results.length > 0) {
            console.log('ℹ️ Default unit "UNIT" already exists.');
        } else {
            await sequelize.query(`
                INSERT INTO units (id, code, name, type, is_base_unit, conversion_factor)
                VALUES (
                    '${require('crypto').randomUUID()}',
                    'UNIT',
                    'Unité par défaut',
                    'standard',
                    true,
                    1
                )
            `);
            console.log('✅ Default unit "UNIT" created successfully.');
        }

    } catch (error) {
        console.error('❌ Error seeding default unit:', error);
    } finally {
        await sequelize.close();
    }
}

seedDefaultUnit();

