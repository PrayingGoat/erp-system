/**
 * Script pour assigner le rôle ADMIN_SYSTEM à l'utilisateur admin
 */
const { User } = require('../src/models');

async function fixAdminRole() {
    try {
        console.log('🔍 Searching for admin user...');

        // Chercher l'utilisateur admin (peu importe l'email exact)
        const adminUser = await User.findOne({
            where: {
                email: 'admin@company.com'
            }
        });

        if (!adminUser) {
            console.error('❌ User admin@company.com not found!');
            // Essayer de trouver n'importe quel utilisateur pour le démo
            const anyUser = await User.findOne();
            if (anyUser) {
                console.log(`⚠️  Found another user: ${anyUser.email}. Assigning admin role to it.`);
                anyUser.roleCode = 'ADMIN_SYSTEM';
                await anyUser.save();
                console.log('✅ Role ADMIN_SYSTEM assigned successfully to', anyUser.email);
            }
            process.exit(1);
        }

        console.log(`✅ Found user: ${adminUser.email}`);

        // Assigner le rôle
        adminUser.roleCode = 'ADMIN_SYSTEM';
        await adminUser.save();

        console.log('🎉 Role ADMIN_SYSTEM assigned successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

fixAdminRole();
