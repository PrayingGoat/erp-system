const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'erp_system',
    password: '1407',
    port: 5432,
});

async function run() {
    try {
        await client.connect();
        console.log('Connected to DB');

        // 4. User
        const email = 'admin@company.com';
        const password = 'password123';
        const hash = bcrypt.hashSync(password, 10);
        const userId = crypto.randomUUID();

        // Clean old
        try {
            await client.query("DELETE FROM user_roles WHERE user_id IN (SELECT id FROM users WHERE email = $1)", [email]);
            await client.query("DELETE FROM users WHERE email = $1", [email]);
        } catch (e) { console.log('Cleanup error (ignored):', e.message); }

        console.log('Inserting User...');
        // Only insert columns known to exist from debug-schema.js
        // id, email, password_hash, first_name, last_name, is_active
        await client.query(`
        INSERT INTO users (id, first_name, last_name, email, password_hash, is_active)
        VALUES ($1, 'Admin', 'System', $2, $3, true)
    `, [userId, email, hash]);

        // 5. Link Role (Try to find ADMIN_SYSTEM)
        const resRole = await client.query("SELECT id FROM roles WHERE code = 'ADMIN_SYSTEM'");
        if (resRole.rowCount > 0) {
            const roleId = resRole.rows[0].id;
            console.log('Linking Role:', roleId);
            await client.query("INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)", [userId, roleId]);
        } else {
            console.log('Role ADMIN_SYSTEM not found, skipping role assignment.');
        }

        console.log('✅ SUCCESS: Admin user created/reset.');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);

        await client.end();
    } catch (e) {
        console.error('ERROR:', e);
        await client.end();
        process.exit(1);
    }
}

run();
