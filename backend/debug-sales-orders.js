const { SalesOrder, Customer, User } = require('./src/models');

async function debug() {
    try {
        console.log('Attempting to fetch sales orders...');
        const { rows, count } = await SalesOrder.findAndCountAll({
            where: {},
            limit: 10,
            offset: 0,
            include: [
                { model: Customer, attributes: ['id', 'name'] },
                { model: User, as: 'salesperson', attributes: ['id', 'firstName', 'lastName'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        console.log(`Success! Found ${count} orders.`);
    } catch (error) {
        console.error('FAILED with error:');
        console.error(error.message);
        if (error.sql) console.error('SQL:', error.sql);
    }
}

debug().then(() => process.exit());
