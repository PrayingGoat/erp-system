const { User, sequelize } = require('../src/models');

async function forceUpdatePermissions() {
    try {
        console.log('🚀 Force updating DIRECTEUR_GENERAL permissions...');

        // 1. Find all users with DIRECTEUR_GENERAL roleCode
        const users = await User.findAll({
            where: {
                roleCode: 'DIRECTEUR_GENERAL'
            }
        });

        console.log(`Found ${users.length} users to update.`);

        for (const user of users) {
            console.log(`Updating ${user.email}...`);
            console.log('Old perms:', JSON.stringify(user.permissions).substring(0, 100) + '...');

            const perms = JSON.parse(JSON.stringify(user.permissions || {}));

            perms.reporting = {
                actions: ['view'],
                restrictions: {}
            };

            user.permissions = perms;
            user.changed('permissions', true);
            await user.save();

            console.log(`✅ Updated permissions saved for user: ${user.email}`);
            console.log('New perms reporting:', !!user.permissions.reporting);
        }

        console.log('🎉 Force update complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating users:', error);
        process.exit(1);
    }
}

forceUpdatePermissions();
