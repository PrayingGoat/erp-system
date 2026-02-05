const { User, sequelize } = require('../src/models');
const PermissionService = require('../src/services/PermissionService');
const bcrypt = require('bcryptjs');

async function createComptable() {
    try {
        const passwordHash = await bcrypt.hash('password123', 10);

        // Get default site
        const site = await sequelize.query('SELECT id FROM sites LIMIT 1', { type: sequelize.QueryTypes.SELECT });
        if (!site[0]) throw new Error('No site found');

        const [user, created] = await User.findOrCreate({
            where: { email: 'comptable@erp.local' },
            defaults: {
                firstName: 'Alice',
                lastName: 'Compta',
                passwordHash: passwordHash,
                siteId: site[0].id,
                isActive: true
            }
        });

        if (created) {
            // Assigner le template de permissions
            const updatedUser = PermissionService.assignRoleTemplate(user, 'COMPTABLE');
            await user.update({
                permissions: updatedUser.permissions,
                roleLabel: updatedUser.roleLabel,
                roleCode: updatedUser.roleCode
            });
            console.log('✅ Utilisateur Comptable créé: comptable@erp.local / password123');
        } else {
            console.log('ℹ️ L\'utilisateur comptable@erp.local existe déjà.');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur:', error);
        process.exit(1);
    }
}

createComptable();
