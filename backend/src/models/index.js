const { sequelize } = require('../config/sequelize');
const User = require('./User');
const Role = require('./Role'); // Conservé pour traçabilité mais non utilisé activement
const Supplier = require('./Supplier');
const Customer = require('./Customer');
const Article = require('./Article');
const Category = require('./Category');
const Unit = require('./Unit');
const Warehouse = require('./Warehouse');

// === NOUVEAUX MODÈLES DE SÉCURITÉ ===
const Delegation = require('./security/Delegation');
const AuditLog = require('./security/AuditLog');
const ValidationRequest = require('./security/ValidationRequest');

// === MODÈLES D'ORGANISATION ===
const Site = require('./organization/Site');
const Department = require('./organization/Department');

// Purchase Module
const PurchaseRequest = require('./PurchaseRequest');
const PurchaseRequestLine = require('./PurchaseRequestLine');
const PurchaseOrder = require('./PurchaseOrder');
const PurchaseOrderLine = require('./PurchaseOrderLine');
const Reception = require('./Reception');
const ReceptionLine = require('./ReceptionLine');

// Stock Module
const StockLevel = require('./StockLevel');
const StockMovement = require('./StockMovement');
const Inventory = require('./Inventory');
const InventoryLine = require('./InventoryLine');
const StockBatch = require('./StockBatch');
const StockPeriod = require('./StockPeriod');

// Sales Module
const SalesOrder = require('./SalesOrder');
const SalesOrderLine = require('./SalesOrderLine');
const Delivery = require('./Delivery');
const DeliveryLine = require('./DeliveryLine');

// Finance Module
const Invoice = require('./Invoice');
const InvoiceLine = require('./InvoiceLine');

// ==========================================
// DEFINING ASSOCIATIONS
// ==========================================

// === ASSOCIATIONS ORGANISATION ===
// Sites
Site.belongsTo(User, { as: 'manager', foreignKey: 'manager_id' });
User.hasMany(Site, { as: 'managedSites', foreignKey: 'manager_id' });

// Departments
Department.belongsTo(User, { as: 'manager', foreignKey: 'manager_id' });
User.hasMany(Department, { as: 'managedDepartments', foreignKey: 'manager_id' });
Department.belongsTo(Department, { as: 'parent', foreignKey: 'parent_department_id' });
Department.hasMany(Department, { as: 'children', foreignKey: 'parent_department_id' });

// Users - Organisation
User.belongsTo(Site, { as: 'site', foreignKey: 'site_id' });
Site.hasMany(User, { as: 'users', foreignKey: 'site_id' });
User.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });
Department.hasMany(User, { as: 'users', foreignKey: 'department_id' });
User.belongsTo(User, { as: 'manager', foreignKey: 'manager_id' });
User.hasMany(User, { as: 'subordinates', foreignKey: 'manager_id' });

// === ASSOCIATIONS SÉCURITÉ ===
// Delegations
Delegation.belongsTo(User, { as: 'fromUser', foreignKey: 'from_user_id' });
Delegation.belongsTo(User, { as: 'toUser', foreignKey: 'to_user_id' });
Delegation.belongsTo(User, { as: 'creator', foreignKey: 'created_by' });
Delegation.belongsTo(User, { as: 'revoker', foreignKey: 'revoked_by' });
User.hasMany(Delegation, { as: 'delegationsGiven', foreignKey: 'from_user_id' });
User.hasMany(Delegation, { as: 'delegationsReceived', foreignKey: 'to_user_id' });

// Validation Requests
ValidationRequest.belongsTo(User, { as: 'requester', foreignKey: 'requested_by' });
ValidationRequest.belongsTo(User, { as: 'validator', foreignKey: 'validated_by' });
User.hasMany(ValidationRequest, { as: 'validationRequestsCreated', foreignKey: 'requested_by' });
User.hasMany(ValidationRequest, { as: 'validationRequestsValidated', foreignKey: 'validated_by' });

// Audit Logs (read-only, pas d'association inverse)
AuditLog.belongsTo(User, { as: 'user', foreignKey: 'user_id' });
AuditLog.belongsTo(Delegation, { as: 'delegation', foreignKey: 'delegation_id' });

// Articles
Article.belongsTo(Category, { foreignKey: 'category_id' });
Category.hasMany(Article, { foreignKey: 'category_id' });
Article.belongsTo(Unit, { as: 'baseUnit', foreignKey: 'base_unit_id' });
Article.belongsTo(Unit, { as: 'purchaseUnit', foreignKey: 'purchase_unit_id' });
Article.belongsTo(Unit, { as: 'salesUnit', foreignKey: 'sales_unit_id' });

// Categories (Self-referencing)
Category.belongsTo(Category, { as: 'parent', foreignKey: 'parent_category_id' });
Category.hasMany(Category, { as: 'children', foreignKey: 'parent_category_id' });

// --- PURCHASE MODULE ---
PurchaseRequest.belongsTo(User, { as: 'requester', foreignKey: 'requester_id' });
PurchaseRequest.belongsTo(User, { as: 'approver', foreignKey: 'approver_id' });
PurchaseRequest.hasMany(PurchaseRequestLine, { as: 'lines', foreignKey: 'request_id' });
PurchaseRequestLine.belongsTo(PurchaseRequest, { foreignKey: 'request_id' });
PurchaseRequestLine.belongsTo(Article, { foreignKey: 'article_id' });
PurchaseRequestLine.belongsTo(Unit, { foreignKey: 'unit_id' });

PurchaseOrder.belongsTo(Supplier, { foreignKey: 'supplier_id' });
PurchaseOrder.belongsTo(User, { as: 'buyer', foreignKey: 'buyer_id' });
PurchaseOrder.belongsTo(User, { as: 'approver', foreignKey: 'approved_by' });
PurchaseOrder.hasMany(PurchaseOrderLine, { as: 'lines', foreignKey: 'order_id' });
PurchaseOrderLine.belongsTo(PurchaseOrder, { foreignKey: 'order_id' });
PurchaseOrderLine.belongsTo(Article, { foreignKey: 'article_id' });
PurchaseOrderLine.belongsTo(Unit, { foreignKey: 'unit_id' });
PurchaseOrderLine.belongsTo(PurchaseRequestLine, { foreignKey: 'request_line_id' });

Reception.belongsTo(PurchaseOrder, { foreignKey: 'order_id' });
Reception.belongsTo(Supplier, { foreignKey: 'supplier_id' });
Reception.belongsTo(User, { as: 'receiver', foreignKey: 'receiver_id' });
Reception.hasMany(ReceptionLine, { as: 'lines', foreignKey: 'reception_id' });
ReceptionLine.belongsTo(Reception, { foreignKey: 'reception_id' });
ReceptionLine.belongsTo(Article, { foreignKey: 'article_id' });
ReceptionLine.belongsTo(PurchaseOrderLine, { foreignKey: 'order_line_id' });

// --- STOCK MODULE ---
StockLevel.belongsTo(Article, { foreignKey: 'article_id' });
StockLevel.belongsTo(Warehouse, { foreignKey: 'warehouse_id' });
StockMovement.belongsTo(Article, { foreignKey: 'article_id' });
StockMovement.belongsTo(User, { as: 'creator', foreignKey: 'created_by' });

Inventory.hasMany(InventoryLine, { as: 'lines', foreignKey: 'inventory_id' });
InventoryLine.belongsTo(Inventory, { foreignKey: 'inventory_id' });
InventoryLine.belongsTo(Article, { foreignKey: 'article_id' });

// --- TRACEABILITY ---
StockBatch.belongsTo(Article, { foreignKey: 'article_id' });
Article.hasMany(StockBatch, { foreignKey: 'article_id' });

// Association entre StockLevel et StockBatch (pour voir les dates d'expiration dans la liste des stocks)
StockLevel.belongsTo(StockBatch, {
    as: 'batchInfo',
    foreignKey: 'batchNumber',
    targetKey: 'batchNumber',
    constraints: false
});

// --- SALES MODULE ---
SalesOrder.belongsTo(Customer, { foreignKey: 'customer_id' });
SalesOrder.belongsTo(User, { as: 'salesperson', foreignKey: 'salesperson_id' });
SalesOrder.hasMany(SalesOrderLine, { as: 'lines', foreignKey: 'order_id' });
SalesOrderLine.belongsTo(SalesOrder, { foreignKey: 'order_id' });
SalesOrderLine.belongsTo(Article, { foreignKey: 'article_id' });
SalesOrderLine.belongsTo(Unit, { foreignKey: 'unit_id' });

Delivery.belongsTo(SalesOrder, { foreignKey: 'order_id' });
Delivery.belongsTo(Customer, { foreignKey: 'customer_id' });
Delivery.belongsTo(User, { as: 'shipper', foreignKey: 'shipper_id' });
Delivery.hasMany(DeliveryLine, { as: 'lines', foreignKey: 'delivery_id' });
DeliveryLine.belongsTo(Delivery, { foreignKey: 'delivery_id' });
DeliveryLine.belongsTo(Article, { foreignKey: 'article_id' });
DeliveryLine.belongsTo(SalesOrderLine, { foreignKey: 'order_line_id' });

// --- FINANCE MODULE ---
Invoice.belongsTo(Customer, { foreignKey: 'customer_id' });
Invoice.belongsTo(Supplier, { foreignKey: 'supplier_id' });
Invoice.belongsTo(SalesOrder, { as: 'saleOrder', foreignKey: 'sale_order_id' });
Invoice.belongsTo(PurchaseOrder, { as: 'purchaseOrder', foreignKey: 'purchase_order_id' });
Invoice.belongsTo(Site, { foreignKey: 'site_id' });
Invoice.belongsTo(User, { as: 'creator', foreignKey: 'created_by' });
Invoice.hasMany(InvoiceLine, { as: 'lines', foreignKey: 'invoice_id' });

InvoiceLine.belongsTo(Invoice, { foreignKey: 'invoice_id' });
InvoiceLine.belongsTo(Article, { foreignKey: 'article_id' });
InvoiceLine.belongsTo(Unit, { foreignKey: 'unit_id' });

// Export all models
module.exports = {
    // Core
    User,
    Role, // Conservé pour historique
    Permission: require('./Permission'), // Export permission model
    RolePermission: require('./associations/RolePermission'), // Export junction model

    // Organisation
    Site,
    Department,

    // Sécurité
    Delegation,
    AuditLog,
    ValidationRequest,

    // Business
    Supplier,
    Customer,
    Article,
    Category,
    Unit,
    Warehouse,

    // Purchases
    PurchaseRequest,
    PurchaseRequestLine,
    PurchaseOrder,
    PurchaseOrderLine,
    Reception,
    ReceptionLine,

    // Stock
    StockLevel,
    StockMovement,
    Inventory,
    InventoryLine,
    StockBatch,
    StockPeriod,

    // Sales
    SalesOrder,
    SalesOrderLine,
    Delivery,
    DeliveryLine,

    // Finance
    Invoice,
    InvoiceLine,

    sequelize // Export sequelize instance
};
