const { User, Site, Department } = require('../src/models');
const { Op } = require('sequelize');

async function testUserQuery() {
    try {
        console.log('Testing User query with inclusions...');

        // Simuler la requête du contrôleur
        const users = await User.findAndCountAll({
            attributes: ['id', 'email', 'firstName', 'lastName', 'roleCode'],
            include: [
                { model: Site, as: 'site', attributes: ['id', 'name', 'code'] },
                { model: Department, as: 'department', attributes: ['id', 'name', 'code'] }
            ],
            limit: 5
        });

        console.log('Query successful!');
        console.log(`Found ${users.count} users.`);
        console.log('First user:', JSON.stringify(users.rows[0], null, 2));

    } catch (error) {
        console.error('Query failed:', error);
        console.error('Message:', error.message);
        if (error.original) {
            console.error('SQL Error:', error.original.message);
            console.error('SQL:', error.original.sql);
        }
    }
}

testUserQuery();
