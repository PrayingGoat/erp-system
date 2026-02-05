/**
 * Script pour lister les utilisateurs et tester les mots de passe par défaut
 */
const { User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function listUsers() {
    try {
        const users = await User.findAll({
            attributes: ['id', 'email', 'firstName', 'lastName', 'roleCode', 'passwordHash', 'isActive']
        });

        console.log('\n📋 LISTE DES UTILISATEURS\n');

        for (const user of users) {
            let passwordStatus = '❓ Inconnu (Hash)';

            // Tester les mots de passe courants
            if (await bcrypt.compare('admin123', user.passwordHash)) passwordStatus = '✅ admin123';
            else if (await bcrypt.compare('password123', user.passwordHash)) passwordStatus = '✅ password123';
            else if (await bcrypt.compare('123456', user.passwordHash)) passwordStatus = '✅ 123456';
            else if (await bcrypt.compare('user123', user.passwordHash)) passwordStatus = '✅ user123';
            else if (await bcrypt.compare('1407', user.passwordHash)) passwordStatus = '✅ 1407';

            console.log(`👤 ${user.firstName} ${user.lastName}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Rôle:  ${user.roleCode || 'AUCUN'}`);
            console.log(`   Pass:  ${passwordStatus}`);
            console.log('');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

listUsers();
