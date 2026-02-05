const { StockLevel, Article, Warehouse, sequelize } = require('./src/models');

async function seedStock() {
    try {
        console.log('Seeding Stock...');

        // 1. Get first article and warehouse
        const article = await Article.findOne();
        const warehouse = await Warehouse.findOne();

        if (!article || !warehouse) {
            console.log('Missing Article or Warehouse. Cannot seed stock.');
            return;
        }

        console.log(`Seeding stock for Article: ${article.name} in Warehouse: ${warehouse.name}`);

        // 2. Create or Update StockLevel
        // Ensure we have the siteId from the warehouse
        const siteId = warehouse.siteId;
        if (!siteId) {
            console.log('Warehouse does not have a siteId. Cannot seed stock.');
            return;
        }

        const [stockLevel, created] = await StockLevel.findOrCreate({
            where: {
                articleId: article.id,
                warehouseId: warehouse.id
            },
            defaults: {
                quantityOnHand: 100,
                quantityReserved: 0,
                reorderLevel: 10,
                siteId: siteId // Add siteId here
            }
        });

        if (!created) {
            await stockLevel.update({ quantityOnHand: 100 });
            console.log('Stock updated to 100.');
        } else {
            console.log('Stock created with 100.');
        }

    } catch (error) {
        console.error('Error seeding stock:', error);
    } finally {
        await sequelize.close();
    }
}

if (require.main === module) {
    seedStock();
}
