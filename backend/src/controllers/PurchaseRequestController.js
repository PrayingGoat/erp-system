const BaseController = require('./BaseController');
const { PurchaseRequest, PurchaseRequestLine, Article, User, sequelize } = require('../models');
const logger = require('../config/logger');

class PurchaseRequestController extends BaseController {
    constructor() {
        super(PurchaseRequest, 'PurchaseRequest');
    }

    /**
     * Create Purchase Request with Lines
     */
    async create(req, res) {
        const t = await sequelize.transaction();

        try {
            const { lines, ...requestData } = req.body;

            // Force requester to be current user
            requestData.requesterId = req.user.id;

            // Auto-populate from user profile if missing
            if (!requestData.siteId && req.user.siteId) {
                requestData.siteId = req.user.siteId;
            }
            if (!requestData.departmentId && req.user.departmentId) {
                requestData.departmentId = req.user.departmentId;
            }

            // Generate code if not provided
            if (!requestData.code) {
                requestData.code = `DA-${Date.now()}`;
            }

            // Calculate total amount from lines
            if (lines && lines.length > 0) {
                requestData.totalAmountEstimated = lines.reduce((sum, line) => {
                    return sum + ((parseFloat(line.quantity) || 0) * (parseFloat(line.estimatedPrice) || 0));
                }, 0);
            }

            const purchaseRequest = await PurchaseRequest.create(requestData, { transaction: t });

            if (lines && lines.length > 0) {
                // Fetch articles to get names for default description
                const articleIds = lines.map(l => l.articleId).filter(id => !!id);
                const articles = await Article.findAll({
                    where: { id: articleIds },
                    transaction: t
                });
                const articleMap = articles.reduce((acc, art) => {
                    acc[art.id] = art;
                    return acc;
                }, {});

                const linesToCreate = lines.map(line => {
                    const article = articleMap[line.articleId];
                    return {
                        requestId: purchaseRequest.id,
                        articleId: line.articleId,
                        // If no description provided, use article name
                        description: line.description || article?.name || 'Sans description',
                        // Map quantity from frontend to quantityRequested in model
                        quantityRequested: line.quantityRequested || line.quantity || 0,
                        estimatedUnitPrice: line.estimatedUnitPrice || line.estimatedPrice || 0,
                        unitId: line.unitId || article?.baseUnitId || null,
                        status: 'pending'
                    };
                });

                await PurchaseRequestLine.bulkCreate(linesToCreate, { transaction: t });
            }

            await t.commit();

            logger.info(`Purchase Request created: ${purchaseRequest.code} by ${req.user.email}`);

            // Fetch complete object with lines
            const completeRequest = await PurchaseRequest.findByPk(purchaseRequest.id, {
                include: [{ model: PurchaseRequestLine, as: 'lines' }]
            });

            res.status(201).json({
                success: true,
                data: completeRequest,
                message: 'Purchase request created successfully'
            });

        } catch (error) {
            await t.rollback();
            logger.error('Error creating purchase request:', error);
            res.status(400).json({
                success: false,
                message: error.message || 'Failed to create purchase request'
            });
        }
    }

    /**
     * Override getById to include lines and requester
     */
    async getById(req, res) {
        try {
            const request = await PurchaseRequest.findByPk(req.params.id, {
                include: [
                    { model: PurchaseRequestLine, as: 'lines', include: [Article] },
                    { model: User, as: 'requester', attributes: ['id', 'firstName', 'lastName', 'email'] },
                    { model: User, as: 'approver', attributes: ['id', 'firstName', 'lastName'] }
                ]
            });

            if (!request) {
                return res.status(404).json({ success: false, message: 'Purchase request not found' });
            }

            res.json({ success: true, data: request });
        } catch (error) {
            logger.error('Error details:', error);
            res.status(500).json({ success: false, message: 'Failed to fetch purchase request' });
        }
    }

    /**
     * Approve a Purchase Request
     */
    async approve(req, res) {
        try {
            const { comment } = req.body;

            // Use ApprovalService for validation + approval
            const ApprovalService = require('../services/ApprovalService');

            // 1. Check if user can approve
            const canApprove = await ApprovalService.canApprove(
                req.user.id,
                req.params.id,
                'purchase_request'
            );

            if (!canApprove.allowed) {
                logger.warn(`Approval denied for DA ${req.params.id} by ${req.user.email}: ${canApprove.reason}`);
                return res.status(403).json({
                    success: false,
                    message: canApprove.reason,
                    requiredLevel: canApprove.level
                });
            }

            // 2. Approve
            const request = await ApprovalService.approve(
                req.user.id,
                req.params.id,
                'purchase_request',
                comment
            );

            logger.info(`DA Approved: ${request.code} by ${req.user.email} (Level: ${canApprove.level}, Amount: ${canApprove.amount}€)`);

            res.json({
                success: true,
                message: `Demande d'achat approuvée (niveau ${canApprove.level})`,
                data: request
            });
        } catch (error) {
            logger.error('Approve error:', error);
            res.status(500).json({ success: false, message: error.message || 'Failed to approve request' });
        }
    }

    /**
     * Reject a Purchase Request
     */
    async reject(req, res) {
        try {
            const { reason } = req.body;

            // Use ApprovalService
            const ApprovalService = require('../services/ApprovalService');

            // Reject with validation
            const request = await ApprovalService.reject(
                req.user.id,
                req.params.id,
                'purchase_request',
                reason
            );

            logger.info(`DA Rejected: ${request.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Demande d\'achat rejetée',
                data: request
            });
        } catch (error) {
            logger.error('Reject error:', error);
            res.status(400).json({ success: false, message: error.message || 'Failed to reject request' });
        }
    }

    /**
     * Submit a Purchase Request for Approval
     */
    async submit(req, res) {
        try {
            const request = await PurchaseRequest.findByPk(req.params.id);

            if (!request) {
                return res.status(404).json({ success: false, message: 'Request not found' });
            }

            if (request.status !== 'draft') {
                return res.status(400).json({ success: false, message: 'Only draft requests can be submitted' });
            }

            // Only requester or creator can submit
            if (request.requesterId !== req.user.id) {
                return res.status(403).json({ success: false, message: 'You can only submit your own requests' });
            }

            await request.update({ status: 'pending_approval' });

            logger.info(`DA Submitted: ${request.code} by ${req.user.email}`);

            res.json({
                success: true,
                message: 'Demande soumise pour approbation',
                data: request
            });
        } catch (error) {
            logger.error('Submit error:', error);
            res.status(500).json({ success: false, message: 'Failed to submit request' });
        }
    }

    /**
     * Transform an approved Purchase Request into a Purchase Order (BC)
     */
    async transformToOrder(req, res) {
        const t = await sequelize.transaction();
        try {
            const { supplierId } = req.body;

            if (!supplierId) {
                return res.status(400).json({ success: false, message: 'Un fournisseur est obligatoire pour créer un BC' });
            }

            const request = await PurchaseRequest.findByPk(req.params.id, {
                include: [{ model: PurchaseRequestLine, as: 'lines' }],
                transaction: t
            });

            if (!request) {
                await t.rollback();
                return res.status(404).json({ success: false, message: 'Request not found' });
            }

            if (request.status !== 'approved') {
                await t.rollback();
                return res.status(400).json({ success: false, message: 'Seules les demandes approuvées peuvent être transformées en BC' });
            }

            // Create Purchase Order Header
            const { PurchaseOrder, PurchaseOrderLine } = require('../models');

            const order = await PurchaseOrder.create({
                code: `BC-FROM-DA-${request.code.split('-').pop()}`,
                supplierId,
                siteId: request.siteId,
                buyerId: req.user.id,
                currencyId: request.currencyId || (await sequelize.query('SELECT id FROM currencies LIMIT 1', { type: sequelize.QueryTypes.SELECT, transaction: t }))[0]?.id,
                status: 'draft',
                notes: `Généré depuis la DA ${request.code}. Motifs: ${request.description || ''}`
            }, { transaction: t });

            // Create Order Lines from Request Lines
            let subtotal = 0;
            const orderLines = request.lines.map(line => {
                const total = (parseFloat(line.quantityRequested) || 0) * (parseFloat(line.estimatedUnitPrice) || 0);
                subtotal += total;
                return {
                    orderId: order.id,
                    articleId: line.articleId,
                    description: line.description,
                    quantity: line.quantityRequested,
                    unitPrice: line.estimatedUnitPrice,
                    taxRate: 0,
                    totalPriceNet: total,
                    unitId: line.unitId,
                    requestLineId: line.id
                };
            });

            await PurchaseOrderLine.bulkCreate(orderLines, { transaction: t });

            // Update Order with final calculated total
            await order.update({
                subtotalAmount: subtotal,
                totalAmount: subtotal
            }, { transaction: t });

            // Update Request status
            await request.update({ status: 'ordered' }, { transaction: t });

            await t.commit();
            logger.info(`DA ${request.code} transformed to BC ${order.code} by ${req.user.email}`);

            res.status(201).json({
                success: true,
                message: 'Bon de commande généré avec succès',
                data: order
            });

        } catch (error) {
            await t.rollback();
            logger.error('Transformation error:', error);
            res.status(500).json({ success: false, message: error.message || 'Failed to transform request' });
        }
    }
}

module.exports = new PurchaseRequestController();
