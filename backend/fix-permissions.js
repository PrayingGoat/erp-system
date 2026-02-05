const { Permission, Role, RolePermission, sequelize } = require('./src/models');

async function fix() {
    console.log('Starting Permission Fix...');

    // 1. Ensure Stock Permissions exist
    const [pRead] = await Permission.findOrCreate({
        where: { resource: 'stock', action: 'read' },
        defaults: { description: 'Lecture Stock' }
    });
    console.log('Permission stock:read ensured');

    const [pCreate] = await Permission.findOrCreate({
        where: { resource: 'stock', action: 'create' },
        defaults: { description: 'Creation Stock/Mouvements' }
    });
    console.log('Permission stock:create ensured');

    // 2. Get Roles
    const roles = await Role.findAll({
        where: {
            code: ['ADMIN_SYSTEM', 'CHEF_MAGASIN', 'MAGASINIER_RECEPTION', 'MAGASINIER_SORTIE']
        }
    });
    console.log(`Found ${roles.length} roles to update`);

    // 3. Link them
    for (const role of roles) {
        const perms = [pRead, pCreate];
        for (const p of perms) {
            const [rp, created] = await RolePermission.findOrCreate({
                where: {
                    roleId: role.id,
                    permissionId: p.id
                }
            });
            if (created) {
                console.log(`[OK] Added ${p.resource}:${p.action} to ${role.code}`);
            } else {
                console.log(`[SKIP] ${role.code} already has ${p.resource}:${p.action}`);
            }
        }
    }

    console.log('Permission Fix Completed.');
}

fix().then(() => {
    console.log('Done.');
    process.exit(0);
}).catch(e => {
    console.error(e);
    process.exit(1);
});
