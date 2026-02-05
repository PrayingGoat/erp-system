const bcrypt = require('bcryptjs');
const { User } = require('../src/models');
const PermissionService = require('../src/services/PermissionService');
const logger = require('../src/config/logger');

/**
 * Script pour créer des utilisateurs de test avec permissions Phase 2
 * Usage: node scripts/create-test-users.js
 */

const testUsers = [
    {
        email: 'directeur@erp.local',
        password: 'password123',
        firstName: 'Alexandre',
        lastName: 'Durand',
        roleTemplate: 'DIRECTEUR_GENERAL'
    },
    {
        email: 'daf@erp.local',
        password: 'password123',
        firstName: 'Sophie',
        lastName: 'Bernard',
        roleTemplate: 'DAF'
    },
    {
        email: 'acheteur@erp.local',
        password: 'password123',
        firstName: 'Jean',
        lastName: 'Dupont',
        roleTemplate: 'ACHETEUR'
    },
    {
        email: 'approbateur1@erp.local',
        password: 'password123',
        firstName: 'Marie',
        lastName: 'Martin',
        roleTemplate: 'APPROBATEUR_N1'
    },
    {
        email: 'approbateur2@erp.local',
        password: 'password123',
        firstName: 'Pierre',
        lastName: 'Leroy',
        roleTemplate: 'APPROBATEUR_N2'
    },
    {
        email: 'approbateur3@erp.local',
        password: 'password123',
        firstName: 'Claire',
        lastName: 'Dubois',
        roleTemplate: 'APPROBATEUR_N3'
    },
    {
        email: 'magasinier@erp.local',
        password: 'password123',
        firstName: 'Luc',
        lastName: 'Moreau',
        roleTemplate: 'MAGASINIER'
    },
    {
        email: 'controleur@erp.local',
        password: 'password123',
        firstName: 'Emma',
        lastName: 'Petit',
        roleTemplate: 'CONTROLEUR_STOCKS'
    },
    {
        email: 'commercial@erp.local',
        password: 'password123',
        firstName: 'Thomas',
        lastName: 'Roux',
        roleTemplate: 'COMMERCIAL'
    },
    {
        email: 'vendeur@erp.local',
        password: 'password123',
        firstName: 'Julie',
        lastName: 'Garcia',
        roleTemplate: 'VENDEUR'
    }
];

async function createTestUsers() {
    try {
        console.log('🚀 Starting test user creation...\n');

        for (const userData of testUsers) {
            // Vérifier si l'utilisateur existe déjà
            const existing = await User.findOne({ where: { email: userData.email } });

            if (existing) {
                console.log(`⏭️  User ${userData.email} already exists, skipping...`);
                continue;
            }

            // Hasher le mot de passe
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(userData.password, salt);

            // Créer l'utilisateur
            const user = await User.create({
                email: userData.email,
                passwordHash,
                firstName: userData.firstName,
                lastName: userData.lastName,
                isActive: true
            });

            // Assigner le template de rôle
            PermissionService.assignRoleTemplate(user, userData.roleTemplate);
            await user.save();

            console.log(`✅ Created: ${userData.email}`);
            console.log(`   Role: ${user.roleLabel} (${userData.roleTemplate})`);
            console.log(`   Permissions modules: ${Object.keys(user.permissions).join(', ')}\n`);
        }

        console.log('✨ All test users created successfully!');
        console.log('\n📋 Login credentials:');
        console.log('   Email: <role>@erp.local');
        console.log('   Password: password123');
        console.log('\n   Example: acheteur@erp.local / password123');

    } catch (error) {
        console.error('❌ Error creating test users:', error);
        throw error;
    }
}

// Execute if run directly
if (require.main === module) {
    createTestUsers()
        .then(() => {
            console.log('\n✅ Script completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Script failed:', error);
            process.exit(1);
        });
}

module.exports = { createTestUsers };
