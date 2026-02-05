const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { Role, Permission, RolePermission } = require('../src/models');
const { sequelize } = require('../src/config/sequelize');

async function fixPermissions() {
    try {
        console.log('--- FIX ADMIN PERMISSIONS ---');

        // 1. Get ADMIN_SYSTEM role
        const adminRole = await Role.findOne({ where: { code: 'ADMIN_SYSTEM' } });
        if (!adminRole) {
            console.error('Role ADMIN_SYSTEM not found!');
            return;
        }
        console.log(`Found Admin Role: ${adminRole.name} [${adminRole.id}]`);

        // 2. Get all permissions
        const allPermissions = await Permission.findAll();
        console.log(`Found ${allPermissions.length} total permissions in system.`);

        // 3. Link each permission to the role
        let count = 0;
        for (const perm of allPermissions) {
            try {
                // Upsert logic (or just try insert if it doesn't exist)
                const [rp, created] = await RolePermission.findOrCreate({
                    where: {
                        roleId: adminRole.id,
                        permissionId: perm.id
                    }
                });

                if (created) {
                    count++;
                }
            } catch (err) {
                console.warn(`Could not link ${perm.resource}:${perm.action}: ${err.message}`);
            }
        }

        console.log(`Successfully linked ${count} new permissions to ADMIN_SYSTEM.`);
        console.log('✅ Fix completed.');

    } catch (error) {
        console.error('Critical Error during fix:', error);
    } finally {
        await sequelize.close();
    }
}

fixPermissions();
