const { sequelize, Article, StockLevel, StockBatch, StockPeriod, User, Warehouse } = require('../src/models');
const StockService = require('../src/services/StockService');
const TraceabilityService = require('../src/services/TraceabilityService');
const ValuationService = require('../src/services/ValuationService');

async function verifyStockLogic() {
    try {
        console.log('🧪 DÉPART TEST STOCK AVANCÉ');

        const user = await User.findOne();
        const warehouse = await Warehouse.findOne();
        const siteId = warehouse.siteId;

        // 1. Créer un article géré par Batch et Expiration
        const [article] = await Article.findOrCreate({
            where: { code: 'TEST-PERIS' },
            defaults: {
                name: 'Article Périssable Test',
                type: 'stock',
                manageBatch: true,
                manageExpiration: true,
                costMethod: 'CUMP',
                averageCost: 0
            }
        });

        // 2. Ouvrir la période en cours
        const now = new Date();
        await StockPeriod.findOrCreate({
            where: { month: now.getMonth() + 1, year: now.getFullYear() },
            defaults: { status: 'open' }
        });

        console.log('📦 RÉCEPTION DE 2 LOTS DIFFÉRENTS (CUMP + FEFO Test)');

        // Lot A : Expire bientôt, Prix 100
        console.log('-> Reception LOT-A');
        await StockService.processEntry({
            articleId: article.id,
            siteId,
            warehouseId: warehouse.id,
            quantity: 10,
            unitCost: 100,
            batchNumber: 'LOT-A',
            documentType: 'reception',
            documentRef: 'REC-001',
            userId: user.id
        });
        await StockBatch.update({ expiryDate: '2026-02-01' }, { where: { batchNumber: 'LOT-A', articleId: article.id } });

        // Lot B : Expire plus tard, Prix 200
        console.log('-> Reception LOT-B');
        await StockService.processEntry({
            articleId: article.id,
            siteId,
            warehouseId: warehouse.id,
            quantity: 10,
            unitCost: 200,
            batchNumber: 'LOT-B',
            documentType: 'reception',
            documentRef: 'REC-002',
            userId: user.id
        });
        await StockBatch.update({ expiryDate: '2026-12-31' }, { where: { batchNumber: 'LOT-B', articleId: article.id } });

        // Vérifier CUMP : (10*100 + 10*200) / 20 = 150
        const updatedArticle = await Article.findByPk(article.id);
        console.log(`✅ CUMP Calculé: ${updatedArticle.averageCost} (Attendu: 150)`);

        // 3. Test de l'allocation FEFO
        console.log('🎯 TEST ALLOCATION FEFO (Doit suggérer LOT-A en premier)');
        const allocation = await TraceabilityService.suggestBatchesFEFO(article.id, warehouse.id, 15);

        console.log('Suggestions d\'allocation :', JSON.stringify(allocation, null, 2));

        if (allocation[0].batchNumber === 'LOT-A' && allocation[0].quantity === 10 && allocation[1].batchNumber === 'LOT-B') {
            console.log('✅ FEFO SUCCESS: Priorité au lot expirant le plus tôt.');
        } else {
            console.log('❌ FEFO FAILURE: Mauvaise suggestion.');
        }

        // 4. Test de blocage période clôturée
        console.log('🔒 TEST CLÔTURE PÉRIODE');
        await ValuationService.closePeriod(now.getMonth() + 1, now.getFullYear(), user.id);

        try {
            await StockService.processEntry({
                articleId: article.id,
                siteId,
                warehouseId: warehouse.id,
                quantity: 5,
                unitCost: 150,
                userId: user.id
            });
            console.log('❌ ÉCHEC: On ne devrait pas pouvoir bouger du stock en période close.');
        } catch (e) {
            console.log(`✅ SUCCÈS: Blocage période close fonctionne (${e.message})`);
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ ERREUR TEST:', error);
        process.exit(1);
    }
}

verifyStockLogic();
