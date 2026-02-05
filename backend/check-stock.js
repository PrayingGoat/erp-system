const { StockLevel, Article, Warehouse, sequelize } = require('./src/models');

async function checkStock() {
    try {
        console.log('Checking Stock Levels...');
        const stockLevels = await StockLevel.findAll({
            include: [
                { model: Article, attributes: ['code', 'name'] },
                { model: Warehouse, attributes: ['code', 'name'] }
            ]
        });

        if (stockLevels.length === 0) {
            console.log('No stock levels found.');
        } else {
            console.log('Stock Levels:');
            stockLevels.forEach(sl => {
                console.log(`- ${sl.Article.name} (${sl.Warehouse.name}): OnHand=${sl.quantityOnHand}, Reserved=${sl.quantityReserved}`);
            });
        }
    } catch (error) {
        console.error('Error checking stock:', error);
    } finally {
        await sequelize.close();
    }
}

if (require.main === module) {
    checkStock();
}
