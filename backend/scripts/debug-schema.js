const { Client } = require('pg');

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'erp_system',
    password: '1407',
    port: 5432,
});

async function run() {
    await client.connect();
    const res = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'");
    console.log('Columns:', res.rows.map(r => r.column_name));
    await client.end();
}
run();
