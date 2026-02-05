const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/models');
const logger = require('../src/config/logger');

async function runSqlFile(filename) {
    try {
        const filePath = path.join(__dirname, '../../database/schema', filename);
        console.log('Resolved path:', filePath);
        if (!fs.existsSync(filePath)) {
            console.error(`File NOT found: ${filePath}`);
            return;
        }

        const sql = fs.readFileSync(filePath, 'utf8');
        console.log(`Executing SQL file: ${filename}, length: ${sql.length}`);

        await sequelize.query(sql);

        console.log(`Successfully executed ${filename}`);
    } catch (error) {
        logger.error(`Error executing ${filename}:`, error);
    }
}

async function main() {
    try {
        await runSqlFile('10_create_warehouses_fix.sql');
    } catch (error) {
        console.error('Script error:', error);
    } finally {
        await sequelize.close();
    }
}

if (require.main === module) {
    main();
}
