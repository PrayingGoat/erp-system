const { User } = require('../src/models');
const PermissionService = require('../src/services/PermissionService');
const logger = require('../src/config/logger');

/**
 * Script pour mettre à jour les permissions des utilisateurs existants
 * suite à l'ajout des droits de validation des BC (validate_order, submit_order).
 */
async function updatePermissions() {
    try {
        console.log('🔄 Mise à jour des permissions utilisateurs...');

        const users = await User.findAll();
        let count = 0;

        for (const user of users) {
            // Trouver le template correspondant au rôle (si possible via roleCode ou email)
            let roleTemplate = null;

            if (user.roleCode) {
                roleTemplate = user.roleCode;
            } else if (user.email.includes('daf')) roleTemplate = 'DAF';
            else if (user.email.includes('directeur')) roleTemplate = 'DIRECTEUR_GENERAL';
            else if (user.email.includes('acheteur')) roleTemplate = 'ACHETEUR';
            else if (user.email.includes('approbateur')) {
                if (user.email.includes('1')) roleTemplate = 'APPROBATEUR_N1';
                else if (user.email.includes('2')) roleTemplate = 'APPROBATEUR_N2';
                else if (user.email.includes('3')) roleTemplate = 'APPROBATEUR_N3';
            }

            if (roleTemplate) {
                // Réassigner les permissions à jour depuis le PermissionService
                PermissionService.assignRoleTemplate(user, roleTemplate);
                await user.save();
                console.log(`✅ Permissions updated for ${user.email} (${roleTemplate})`);
                count++;
            }
        }

        console.log(`✨ Terminé! ${count} utilisateurs mis à jour.`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Erreur:', error);
        process.exit(1);
    }
}

updatePermissions();
