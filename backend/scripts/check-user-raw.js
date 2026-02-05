const { Client } = require('pg');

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

        // 1. Check Sites
        const resSites = await client.query("SELECT * FROM sites");
        console.log('Sites found:', resSites.rowCount);
        if (resSites.rowCount > 0) console.log('First Site:', resSites.rows[0].code);

        // 2. Check User
        const res = await client.query("SELECT email, password_hash, is_active, deleted_at FROM users WHERE email LIKE '%company.com%'");
        console.log('User found:', res.rowCount);

        if (res.rowCount > 0) {
            console.log('User Details:', res.rows[0]);
        } else {
            console.log('NO USER FOUND!');
        }

        await client.end();
    } catch (e) {
        console.error(e);
    }
}

run();
