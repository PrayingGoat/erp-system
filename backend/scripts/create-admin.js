const { sequelize, User, Role, Warehouse } = require('../src/models');

async function createAdmin() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // 1. Get a valid Site (Warehouse linked usually, or Site entity directly? Let's check Schema)
        // In Phase 1 we created 'entities' and 'sites'.
        // Let's use raw query to find a site ID if we don't have the Site model imported explicitly (it might be inside models/index.js but maybe not exported as 'Site' uppercase)

        // Check models export
        const [sites] = await sequelize.query("SELECT id FROM sites LIMIT 1");
        if (sites.length === 0) {
            console.error("No sites found! Cannot create user linked to site.");
            // Create a default site?
            await sequelize.query("INSERT INTO entities (id, name, code, is_active) VALUES ('e1111111-1111-1111-1111-111111111111', 'MyCompany', 'COMP', true)");
            await sequelize.query("INSERT INTO sites (id, entity_id, name, code, is_active) VALUES ('s2222222-2222-2222-2222-222222222222', 'e1111111-1111-1111-1111-111111111111', 'Headquarters', 'HQ', true)");
            sites.push({ id: 's2222222-2222-2222-2222-222222222222' });
        }
        const siteId = sites[0].id;
        console.log('Using Site ID:', siteId);

        const email = 'admin@company.com';
        const password = 'password123';

        const existing = await User.findOne({ where: { email } });
        if (existing) {
            console.log('User already exists.');
            process.exit(0);
        }

        const adminRole = await Role.findOne({ where: { code: 'ADMIN_SYSTEM' } });

        const user = await User.create({
            firstName: 'Admin',
            lastName: 'System',
            email: email,
            password: password,
            isActive: true,
            siteId: siteId
        });

        if (adminRole) {
            // UserRole table
            await sequelize.query(`INSERT INTO user_roles (user_id, role_id) VALUES ('${user.id}', '${adminRole.id}')`);
            console.log('Role ADMIN assigned.');
        }

        console.log(`SUCCESS: User ${email} created.`);
        process.exit(0);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

createAdmin();
