const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { User, Role, Permission } = require('../src/models');
const { sequelize } = require('../src/config/sequelize');

async function debugPermissions(email) {
    try {
        const user = await User.findOne({
            where: { email },
            include: [
                {
                    model: Role,
                    through: { attributes: ['validFrom', 'validUntil'] },
                    include: [
                        {
                            model: Permission,
                            through: { attributes: ['conditions'] }
                        }
                    ]
                }
            ]
        });

        if (!user) {
            console.log(`User ${email} not found`);
            return;
        }

        console.log(`User: ${user.email} (ID: ${user.id}, isActive: ${user.isActive})`);

        if (!user.Roles || user.Roles.length === 0) {
            console.log('No roles assigned.');
            return;
        }

        user.Roles.forEach(role => {
            console.log(`\nRole: ${role.name} (${role.code})`);
            const ur = role.UserRole;
            console.log(`  Validity: From ${ur.validFrom} To ${ur.validUntil}`);

            if (!role.Permissions || role.Permissions.length === 0) {
                console.log('  No permissions for this role.');
            } else {
                role.Permissions.forEach(perm => {
                    console.log(`  - Permission: ${perm.resource}:${perm.action} (ID: ${perm.id})`);
                });
            }
        });

    } catch (error) {
        console.error('Error debugging permissions:', error);
    } finally {
        await sequelize.close();
    }
}

const email = process.argv[2] || 'admin@company.com';
debugPermissions(email);
