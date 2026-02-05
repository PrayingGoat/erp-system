const { User } = require('../src/models');
const PermissionService = require('../src/services/PermissionService');

/**
 * Script pour vérifier les utilisateurs et leurs permissions
 * Usage: node scripts/check-user-permissions.js
 */

async function checkUserPermissions() {
    try {
        const users = await User.findAll({
            attributes: ['id', 'email', 'firstName', 'lastName', 'roleLabel', 'permissions'],
            order: [['email', 'ASC']]
        });

        console.log('\n=== UTILISATEURS ET LEURS PERMISSIONS ===\n');

        users.forEach(user => {
            console.log(`📧 Email: ${user.email}`);
            console.log(`👤 Nom: ${user.firstName} ${user.lastName}`);
            console.log(`🎭 Rôle: ${user.roleLabel || 'Aucun rôle assigné'}`);

            if (user.permissions && Object.keys(user.permissions).length > 0) {
                console.log(`✅ Permissions modules: ${Object.keys(user.permissions).join(', ')}`);
            } else {
                console.log(`❌ Aucune permission assignée`);
            }
            console.log('---');
        });

        // Compter les utilisateurs avec/sans permissions
        const withPerms = users.filter(u => u.permissions && Object.keys(u.permissions).length > 0);
        const withoutPerms = users.filter(u => !u.permissions || Object.keys(u.permissions).length === 0);

        console.log(`\n📊 STATISTIQUES:`);
        console.log(`   Total utilisateurs: ${users.length}`);
        console.log(`   Avec permissions: ${withPerms.length}`);
        console.log(`   Sans permissions: ${withoutPerms.length}`);

        if (withoutPerms.length > 0) {
            console.log(`\n⚠️  Utilisateurs sans permissions:`);
            withoutPerms.forEach(u => {
                console.log(`   - ${u.email} (${u.firstName} ${u.lastName})`);
            });
        }

    } catch (error) {
        console.error('❌ Erreur:', error);
        throw error;
    }
}

// Execute if run directly
if (require.main === module) {
    checkUserPermissions()
        .then(() => {
            console.log('\n✅ Vérification terminée');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Échec:', error);
            process.exit(1);
        });
}

module.exports = { checkUserPermissions };
