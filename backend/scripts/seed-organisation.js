const { Site, Department, User, sequelize } = require('../src/models');
const logger = require('../src/config/logger');

/**
 * Script pour initialiser l'organisation (Site et Département)
 * et les lier aux utilisateurs de test.
 */
async function seedOrganisation() {
    const transaction = await sequelize.transaction();
    try {
        console.log('🏗️  Seeding Organisation data...');

        // 1. Créer un Site par défaut
        const [site] = await Site.findOrCreate({
            where: { code: 'SITE_PRINCIPAL' },
            defaults: {
                name: 'Siège Social / Site Principal',
                type: 'bureau',
                address: '123 Avenue de l\'ERP',
                city: 'Antananarivo',
                country: 'Madagascar',
                isActive: true
            },
            transaction
        });
        console.log(`✅ Site created/found: ${site.name}`);

        // 2. Créer quelques Départements
        const departments = [
            { code: 'DIR', name: 'Direction Générale' },
            { code: 'ACH', name: 'Achats & Logistique' },
            { code: 'VEN', name: 'Ventes & Marketing' },
            { code: 'MAG', name: 'Magasin & Stock' },
            { code: 'FIN', name: 'Finance & Comptabilité' }
        ];

        const deptMap = {};
        for (const deptData of departments) {
            const [dept] = await Department.findOrCreate({
                where: { code: deptData.code },
                defaults: {
                    name: deptData.name,
                    siteId: site.id,
                    isActive: true
                },
                transaction
            });
            deptMap[deptData.code] = dept.id;
            console.log(`✅ Department created/found: ${dept.name}`);
        }

        // 3. Associer les utilisateurs aux sites et départements
        const users = await User.findAll({ transaction });
        for (const user of users) {
            let deptId = null;

            // Logique simple d'attribution de département par email/rôle
            if (user.email.includes('directeur')) deptId = deptMap['DIR'];
            else if (user.email.includes('acheteur') || user.email.includes('approbateur')) deptId = deptMap['ACH'];
            else if (user.email.includes('magasinier') || user.email.includes('controleur')) deptId = deptMap['MAG'];
            else if (user.email.includes('commercial') || user.email.includes('vendeur')) deptId = deptMap['VEN'];
            else if (user.email.includes('daf')) deptId = deptMap['FIN'];

            await user.update({
                siteId: site.id,
                departmentId: deptId
            }, { transaction });

            console.log(`🔗 Linked user ${user.email} to Site ${site.code} and Dept ${deptId ? 'mapped' : 'none'}`);
        }

        await transaction.commit();
        console.log('✨ Organisation seeding completed successfully!');

    } catch (error) {
        await transaction.rollback();
        console.error('❌ Error seeding organisation:', error);
        throw error;
    }
}

if (require.main === module) {
    seedOrganisation()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

module.exports = { seedOrganisation };
