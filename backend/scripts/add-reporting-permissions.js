const { sequelize, Permission, Role, RolePermission } = require('../src/models');
console.log('Permission:', Permission);
console.log('Role:', Role);
console.log('RolePermission:', RolePermission);
const logger = require('../src/config/logger');

async function addReportingPermissions() {
    const t = await sequelize.transaction();
    try {
        console.log('🔄 Adding Reporting permissions...');

        // 1. Create/Ensure 'reporting' 'view' permission exists
        const [perm, created] = await Permission.findOrCreate({
            where: {
                resource: 'reporting',
                action: 'view'
            },
            defaults: {
                description: 'Voir les rapports et KPIs'
            },
            transaction: t
        });

        if (created) console.log('✅ Permission reporting.view created');
        else console.log('ℹ️ Permission reporting.view already exists');

        // 2. Assign to Roles (ADMIN and DIRECTEUR_GENERAL)
        const rolesToUpdate = ['ADMIN', 'DIRECTEUR_GENERAL'];

        for (const roleCode of rolesToUpdate) {
            const role = await Role.findOne({ where: { code: roleCode }, transaction: t });
            if (role) {
                // Direct creation to avoid mixin issues
                await RolePermission.findOrCreate({
                    where: {
                        roleId: role.id,
                        permissionId: perm.id
                    },
                    transaction: t
                });
                console.log(`✅ Assigned reporting.view to ${roleCode}`);
            } else {
                console.warn(`⚠️ Role ${roleCode} not found`);
            }
        }

        await t.commit();
        console.log('🎉 Reporting permissions setup complete!');
        process.exit(0);

    } catch (error) {
        await t.rollback();
        console.error('❌ Error adding permissions:', error);
        process.exit(1);
    }
}

addReportingPermissions();
