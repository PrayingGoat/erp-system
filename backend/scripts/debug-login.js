const { sequelize, User } = require('../src/models');
const bcrypt = require('bcryptjs');

async function debugLogin() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const email = 'admin@company.com';
        const password = 'password123';

        // 1. Find User
        const user = await User.findOne({
            where: { email },
            raw: true // Get raw data to see exactly what is in DB
        });

        if (!user) {
            console.error('❌ USER NOT FOUND in DB!');
            console.log('Ensure database/schema/09_force_admin_reset.sql ran successfully.');
            process.exit(1);
        }

        console.log('✅ User found:', user.email);
        console.log('Stored Hash:', user.password_hash || user.passwordHash); // Check raw field name

        const storedHash = user.password_hash || user.passwordHash;

        // 2. Compare Password
        const match = await bcrypt.compare(password, storedHash);

        if (match) {
            console.log('✅ PASSWORD MATCH! Login should work.');
        } else {
            console.error('❌ PASSWORD MISMATCH!');
            console.log('Input:', password);
            console.log('Hash:', storedHash);

            // Test generating a new hash
            const newHash = await bcrypt.hash(password, 10);
            console.log('Expected Hash (generated just now):', newHash);
        }

        process.exit(0);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugLogin();
