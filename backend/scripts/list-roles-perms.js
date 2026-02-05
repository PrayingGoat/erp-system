const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { User, Role, Permission } = require('../src/models');
const { sequelize } = require('../src/config/sequelize');

async function listAll() {
    try {
        console.log('--- ROLES ---');
        const roles = await Role.findAll();
        roles.forEach(r => console.log(`${r.name} (${r.code}) [ID: ${r.id}]`));

        console.log('\n--- PERMISSIONS (Sample) ---');
        const perms = await Permission.findAll({ limit: 10 });
        perms.forEach(p => console.log(`${p.resource}:${p.action} [ID: ${p.id}]`));

        const count = await Permission.count();
        console.log(`Total permissions: ${count}`);

        console.log('\n--- ADMIN_SYSTEM PERMISSIONS ---');
        const adminRole = await Role.findOne({
            where: { code: 'ADMIN_SYSTEM' },
            include: [Permission]
        });

        if (adminRole) {
            console.log(`Role: ${adminRole.name}`);
            if (adminRole.Permissions && adminRole.Permissions.length > 0) {
                adminRole.Permissions.forEach(p => console.log(` - ${p.resource}:${p.action}`));
            } else {
                console.log(' No permissions linked to ADMIN_SYSTEM');
            }
        } else {
            console.log(' ADMIN_SYSTEM role not found');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

listAll();
