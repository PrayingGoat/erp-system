-- =====================================================
-- DONNÉES INITIALES (SEED DATA)
-- Phase 1: Rôles, Permissions, Unités, Devises
-- =====================================================

-- =====================================================
-- 1. RÔLES SYSTÈME
-- =====================================================

INSERT INTO roles (id, name, code, description, is_system) VALUES
(uuid_generate_v4(), 'Administrateur Système', 'ADMIN_SYSTEM', 'Accès complet au système', true),
(uuid_generate_v4(), 'Demandeur', 'DEMANDEUR', 'Créer et suivre les demandes d''achat', true),
(uuid_generate_v4(), 'Approbateur N1', 'APPROBATEUR_N1', 'Approuver les demandes niveau 1 (< 10 000)', true),
(uuid_generate_v4(), 'Approbateur N2', 'APPROBATEUR_N2', 'Approuver les demandes niveau 2 (< 50 000)', true),
(uuid_generate_v4(), 'Approbateur N3', 'APPROBATEUR_N3', 'Approuver les demandes niveau 3 (< 100 000)', true),
(uuid_generate_v4(), 'Responsable Finance', 'RESPONSABLE_FINANCE', 'Valider la disponibilité des fonds', true),
(uuid_generate_v4(), 'Acheteur', 'ACHETEUR', 'Créer et gérer les bons de commande', true),
(uuid_generate_v4(), 'Responsable Achats', 'RESPONSABLE_ACHATS', 'Valider les BC et gérer les fournisseurs', true),
(uuid_generate_v4(), 'Magasinier Réception', 'MAGASINIER_RECEPTION', 'Enregistrer les réceptions de marchandises', true),
(uuid_generate_v4(), 'Magasinier Sortie', 'MAGASINIER_SORTIE', 'Préparer et confirmer les sorties de stock', true),
(uuid_generate_v4(), 'Chef Magasin', 'CHEF_MAGASIN', 'Superviser le magasin et autoriser les inventaires', true),
(uuid_generate_v4(), 'Commercial', 'COMMERCIAL', 'Créer devis et commandes clients', true),
(uuid_generate_v4(), 'Responsable Ventes', 'RESPONSABLE_VENTES', 'Valider remises et gérer l''équipe commerciale', true),
(uuid_generate_v4(), 'Comptable Fournisseur', 'COMPTABLE_FOURNISSEUR', 'Gérer les factures et paiements fournisseurs', true),
(uuid_generate_v4(), 'Comptable Client', 'COMPTABLE_CLIENT', 'Gérer la facturation et les encaissements clients', true),
(uuid_generate_v4(), 'DAF', 'DAF', 'Directeur Administratif et Financier', true),
(uuid_generate_v4(), 'Contrôleur', 'CONTROLEUR', 'Valider les ajustements et contrôles', true),
(uuid_generate_v4(), 'Directeur Général', 'DIRECTEUR_GENERAL', 'Approbation finale et vue consolidée', true);

-- =====================================================
-- 2. PERMISSIONS DE BASE
-- =====================================================

-- Permissions Articles
INSERT INTO permissions (resource, action, description) VALUES
('article', 'create', 'Créer un article'),
('article', 'read', 'Consulter les articles'),
('article', 'update', 'Modifier un article'),
('article', 'delete', 'Supprimer un article'),
('article', 'import', 'Importer des articles en masse');

-- Permissions Demandes d'Achat
INSERT INTO permissions (resource, action, description) VALUES
('purchase_request', 'create', 'Créer une demande d''achat'),
('purchase_request', 'read', 'Consulter les demandes d''achat'),
('purchase_request', 'update', 'Modifier une demande d''achat'),
('purchase_request', 'delete', 'Supprimer une demande d''achat'),
('purchase_request', 'approve', 'Approuver une demande d''achat'),
('purchase_request', 'reject', 'Rejeter une demande d''achat');

-- Permissions Bons de Commande
INSERT INTO permissions (resource, action, description) VALUES
('purchase_order', 'create', 'Créer un bon de commande'),
('purchase_order', 'read', 'Consulter les bons de commande'),
('purchase_order', 'update', 'Modifier un bon de commande'),
('purchase_order', 'delete', 'Annuler un bon de commande'),
('purchase_order', 'approve', 'Approuver un bon de commande'),
('purchase_order', 'send', 'Envoyer le BC au fournisseur');

-- Permissions Stock
INSERT INTO permissions (resource, action, description) VALUES
('stock', 'read', 'Consulter les stocks'),
('stock', 'transfer', 'Créer un transfert de stock'),
('stock', 'adjust', 'Ajuster le stock'),
('stock', 'approve_adjustment', 'Approuver un ajustement de stock'),
('stock', 'receive', 'Enregistrer une réception'),
('stock', 'issue', 'Enregistrer une sortie');

-- Permissions Inventaire
INSERT INTO permissions (resource, action, description) VALUES
('inventory', 'create', 'Créer une session d''inventaire'),
('inventory', 'count', 'Effectuer un comptage'),
('inventory', 'validate', 'Valider un inventaire'),
('inventory', 'approve', 'Approuver les ajustements d''inventaire');

-- Permissions Ventes
INSERT INTO permissions (resource, action, description) VALUES
('quote', 'create', 'Créer un devis'),
('quote', 'read', 'Consulter les devis'),
('quote', 'update', 'Modifier un devis'),
('quote', 'convert', 'Convertir devis en commande'),
('sales_order', 'create', 'Créer une commande client'),
('sales_order', 'read', 'Consulter les commandes clients'),
('sales_order', 'update', 'Modifier une commande client'),
('sales_order', 'cancel', 'Annuler une commande client'),
('sales_order', 'deliver', 'Livrer une commande');

-- Permissions Fournisseurs/Clients
INSERT INTO permissions (resource, action, description) VALUES
('supplier', 'create', 'Créer un fournisseur'),
('supplier', 'read', 'Consulter les fournisseurs'),
('supplier', 'update', 'Modifier un fournisseur'),
('customer', 'create', 'Créer un client'),
('customer', 'read', 'Consulter les clients'),
('customer', 'update', 'Modifier un client');

-- Permissions Dashboards
INSERT INTO permissions (resource, action, description) VALUES
('dashboard_purchase', 'read', 'Accès dashboard achats'),
('dashboard_sales', 'read', 'Accès dashboard ventes'),
('dashboard_stock', 'read', 'Accès dashboard stock'),
('dashboard_finance', 'read', 'Accès dashboard finance'),
('dashboard_executive', 'read', 'Accès dashboard direction');

-- =====================================================
-- 3. UNITÉS DE MESURE
-- =====================================================

INSERT INTO units (code, name, type, is_base_unit, conversion_factor) VALUES
-- Pièces
('PCE', 'Pièce', 'piece', true, 1.0),
('DOZ', 'Douzaine', 'piece', false, 12.0),
('CTN', 'Carton', 'piece', false, 1.0), -- À configurer selon produit

-- Poids
('KG', 'Kilogramme', 'weight', true, 1.0),
('G', 'Gramme', 'weight', false, 0.001),
('T', 'Tonne', 'weight', false, 1000.0),
('LB', 'Livre', 'weight', false, 0.453592),

-- Volume
('L', 'Litre', 'volume', true, 1.0),
('ML', 'Millilitre', 'volume', false, 0.001),
('M3', 'Mètre cube', 'volume', false, 1000.0),
('GAL', 'Gallon', 'volume', false, 3.78541),

-- Longueur
('M', 'Mètre', 'length', true, 1.0),
('CM', 'Centimètre', 'length', false, 0.01),
('MM', 'Millimètre', 'length', false, 0.001),
('KM', 'Kilomètre', 'length', false, 1000.0),
('FT', 'Pied', 'length', false, 0.3048);

-- =====================================================
-- 4. DEVISES
-- =====================================================

INSERT INTO currencies (code, name, symbol, is_base_currency, exchange_rate) VALUES
('EUR', 'Euro', '€', true, 1.0),
('USD', 'Dollar américain', '$', false, 1.08),
('GBP', 'Livre sterling', '£', false, 0.86),
('CHF', 'Franc suisse', 'CHF', false, 0.94),
('JPY', 'Yen japonais', '¥', false, 161.50),
('MGA', 'Ariary malgache', 'Ar', false, 4850.0);

-- =====================================================
-- 5. TAXES
-- =====================================================

INSERT INTO taxes (code, name, rate, is_active, valid_from) VALUES
('TVA_20', 'TVA 20%', 20.00, true, '2020-01-01'),
('TVA_10', 'TVA 10%', 10.00, true, '2020-01-01'),
('TVA_5.5', 'TVA 5,5%', 5.50, true, '2020-01-01'),
('TVA_0', 'TVA 0% (Exonéré)', 0.00, true, '2020-01-01');

-- =====================================================
-- 6. CONDITIONS DE PAIEMENT
-- =====================================================

INSERT INTO payment_terms (code, name, days, description, is_active) VALUES
('NET_0', 'Comptant', 0, 'Paiement immédiat', true),
('NET_30', 'Net 30 jours', 30, 'Paiement à 30 jours', true),
('NET_60', 'Net 60 jours', 60, 'Paiement à 60 jours', true),
('NET_90', 'Net 90 jours', 90, 'Paiement à 90 jours', true),
('30_60_90', '30/60/90 jours', 90, 'Paiement échelonné', true),
('45_FDM', '45 jours fin de mois', 45, 'Paiement à 45 jours fin de mois', true);

-- =====================================================
-- 7. CATÉGORIES D'ARTICLES EXEMPLE
-- =====================================================

INSERT INTO categories (code, name, parent_category_id, level, path) VALUES
('CAT_001', 'Matières Premières', NULL, 1, '/Matières Premières'),
('CAT_002', 'Produits Finis', NULL, 1, '/Produits Finis'),
('CAT_003', 'Fournitures', NULL, 1, '/Fournitures'),
('CAT_004', 'Services', NULL, 1, '/Services'),
('CAT_005', 'Consommables', NULL, 1, '/Consommables');

-- =====================================================
-- FIN DES DONNÉES INITIALES
-- =====================================================
