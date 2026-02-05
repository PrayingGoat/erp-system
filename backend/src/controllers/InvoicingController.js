const BaseController = require('./BaseController');
const { Invoice, InvoiceLine, SalesOrder, SalesOrderLine, Customer, Article, Unit, sequelize } = require('../models');
const logger = require('../config/logger');

class InvoicingController extends BaseController {
    constructor() {
        super(Invoice, 'Invoice');
    }

    /**
     * Generate Invoice from Sales Order (BL)
     */
    async generateFromSalesOrder(req, res) {
        const t = await sequelize.transaction();
        try {
            const { orderId } = req.body;

            // 1. Fetch Order with Lines
            const order = await SalesOrder.findByPk(orderId, {
                include: [{ model: SalesOrderLine, as: 'lines' }],
                transaction: t
            });

            if (!order) throw new Error('Commande introuvable');
            if (['shipped', 'delivered'].indexOf(order.status) === -1 && order.status !== 'confirmed') {
                // Support generating from confirmed or shipped
            }

            // Check if already invoiced
            const existingInvoice = await Invoice.findOne({ where: { saleOrderId: order.id }, transaction: t });
            if (existingInvoice) throw new Error('Cette commande a déjà une facture associée');

            // 2. Create Invoice Header
            const invoice = await Invoice.create({
                code: `FACT-${Date.now()}`,
                invoiceDate: new Date(),
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
                invoiceType: 'customer',
                customerId: order.customerId,
                saleOrderId: order.id,
                siteId: order.siteId,
                currencyId: order.currencyId,
                subtotalAmount: order.subtotalAmount,
                discountAmount: order.discountAmount,
                taxAmount: order.taxAmount,
                totalAmount: order.totalAmount,
                status: 'draft',
                createdBy: req.user.id
            }, { transaction: t });

            // 3. Create Invoice Lines
            const invoiceLines = order.lines.map(line => ({
                invoiceId: invoice.id,
                articleId: line.articleId,
                description: line.description,
                quantity: line.quantity,
                unitId: line.unitId,
                unitPrice: line.unitPrice,
                discountPercent: line.discountPercent,
                totalPriceNet: line.totalPriceNet,
                totalPriceTtc: line.totalPriceNet // Simplified if no tax
            }));

            await InvoiceLine.bulkCreate(invoiceLines, { transaction: t });

            // 4. Update Order Status
            await order.update({ status: 'invoiced' }, { transaction: t });

            await t.commit();

            logger.info(`Invoice generated: ${invoice.code} from order ${order.code}`);

            res.status(201).json({
                success: true,
                message: 'Facture générée avec succès',
                data: invoice
            });

        } catch (error) {
            await t.rollback();
            logger.error('Error generating invoice:', error);
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Get All Invoices (with filters)
     */
    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            const where = {};
            if (req.query.status) where.status = req.query.status;
            if (req.query.type) where.invoiceType = req.query.type;

            const { rows, count } = await Invoice.findAndCountAll({
                where,
                limit,
                offset,
                include: [
                    { model: Customer, attributes: ['name'] },
                    { model: SalesOrder, as: 'saleOrder', attributes: ['code'] }
                ],
                order: [['created_at', 'DESC']]
            });

            res.json({
                success: true,
                data: rows,
                pagination: { total: count, page, limit }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Get Invoice Details
     */
    async getById(req, res) {
        try {
            const invoice = await Invoice.findByPk(req.params.id, {
                include: [
                    { model: InvoiceLine, as: 'lines', include: [Article] },
                    { model: Customer },
                    { model: SalesOrder, as: 'saleOrder' }
                ]
            });

            if (!invoice) return res.status(404).json({ success: false, message: 'Facture introuvable' });
            res.json({ success: true, data: invoice });
        } catch (error) {
            res.status(500).json({ success: false });
        }
    }

    /**
     * Validate Invoice
     */
    async validate(req, res) {
        try {
            const invoice = await Invoice.findByPk(req.params.id);
            if (!invoice) throw new Error('Facture introuvable');
            if (invoice.status !== 'draft') throw new Error('Seule une facture brouillon peut être validée');

            await invoice.update({ status: 'validated' });

            res.json({ success: true, message: 'Facture validée', data: invoice });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    /**
     * Download Invoice as PDF
     */
    async downloadPdf(req, res) {
        try {
            const { Invoice, InvoiceLine, Article, Customer, SalesOrder, User, Site } = require('../models');
            const invoice = await Invoice.findByPk(req.params.id, {
                include: [
                    { model: InvoiceLine, as: 'lines', include: [Article] },
                    { model: Customer },
                    { model: Site },
                    {
                        model: SalesOrder,
                        as: 'saleOrder',
                        include: [{ model: User, as: 'salesperson', attributes: ['firstName', 'lastName'] }]
                    }
                ]
            });

            if (!invoice) {
                return res.status(404).json({ success: false, message: 'Facture introuvable' });
            }

            const PdfService = require('../services/PdfService');

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=Facture_${invoice.code}.pdf`);

            PdfService.generateInvoicePdf(invoice, res);

        } catch (error) {
            logger.error('Error generating PDF:', error);
            res.status(500).json({ success: false, message: 'Erreur lors de la génération du PDF' });
        }
    }
}

module.exports = new InvoicingController();
