const { User } = require('../src/models');
const bcrypt = require('bcryptjs');

/**
 * Script de réinitialisation d'urgence des mots de passe
 * Force le mot de passe 'password123' pour tous les utilisateurs de test
 */
async function resetPasswords() {
    try {
        console.log('🔄 Réinitialisation des mots de passe...');

        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash('password123', salt);

        const [count] = await User.update({
            passwordHash: newHash,
            isActive: true,
            isLockedOut: false,
            failedLoginAttempts: 0
        }, {
            where: {} // Tous les utilisateurs
        });

        console.log(`✅ ${count} utilisateurs mis à jour avec le mot de passe 'password123'`);

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        process.exit(0);
    }
}

resetPasswords();
