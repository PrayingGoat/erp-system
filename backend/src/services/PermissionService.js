const logger = require('../config/logger');

/**
 * Service de gestion des permissions utilisateur
 * Phase 2: Account-based RBAC/ABAC system
 */
class PermissionService {
    /**
     * Templates de permissions prédéfinis par rôle
     */
    static ROLE_TEMPLATES = {
        // === DIRECTION ===
        DIRECTEUR_GENERAL: {
            roleLabel: 'Directeur Général',
            permissions: {
                purchases: {
                    actions: ['view', 'approve_all', 'approve_n1', 'approve_n2', 'approve_n3', 'validate_order'],
                    restrictions: {}
                },
                sales: {
                    actions: ['view', 'create', 'update', 'delete', 'approve_all'],
                    restrictions: {}
                },
                stock: {
                    actions: ['view', 'create', 'update', 'adjust_all', 'validate_all', 'ship', 'receive', 'transfer', 'count', 'count_validate'], // DG can do everything
                    restrictions: { canModifyCosts: true }
                },
                finance: {
                    actions: ['view', 'create', 'update', 'validate'],
                    restrictions: {}
                },
                admin: {
                    actions: ['view_users', 'manage_users', 'manage_roles'],
                    restrictions: {}
                },
                reporting: {
                    actions: ['view'],
                    restrictions: {}
                }
            }
        },

        DAF: {
            roleLabel: 'Directeur Administratif et Financier',
            permissions: {
                purchases: {
                    actions: ['view', 'approve_all', 'approve_n1', 'approve_n2', 'approve_n3', 'validate_order'],
                    restrictions: { minAmountToApprove: 0 }
                },
                sales: {
                    actions: ['view', 'approve_discount'],
                    restrictions: {}
                },
                finance: {
                    actions: ['view', 'create', 'update', 'validate'],
                    restrictions: {}
                },
                stock: {
                    actions: ['view', 'validate_adjustment'],
                    restrictions: {}
                },
                admin: {
                    actions: ['view_users'],
                    restrictions: {}
                }
            }
        },

        COMPTABLE: {
            roleLabel: 'Comptable',
            permissions: {
                finance: {
                    actions: ['view', 'create', 'update', 'validate'],
                    restrictions: {}
                },
                purchases: {
                    actions: ['view'],
                    restrictions: {}
                },
                sales: {
                    actions: ['view'],
                    restrictions: {}
                },
                stock: {
                    actions: ['view'],
                    restrictions: {}
                }
            }
        },

        // === ACHATS ===
        ACHETEUR: {
            roleLabel: 'Acheteur',
            permissions: {
                purchases: {
                    actions: ['view', 'create', 'update', 'print', 'submit_order'], // submit_order ajouté
                    restrictions: {
                        canApproveOwn: false
                    }
                },
                suppliers: {
                    actions: ['view', 'create', 'update'],
                    restrictions: {}
                },
                stock: {
                    actions: ['view'],
                    restrictions: {}
                }
            }
        },

        APPROBATEUR_N1: {
            roleLabel: 'Approbateur Niveau 1',
            permissions: {
                purchases: {
                    actions: ['view', 'approve_n1'],
                    restrictions: {
                        maxAmountToApprove: 10000,
                        minAmountToApprove: 0
                    }
                }
            }
        },

        APPROBATEUR_N2: {
            roleLabel: 'Approbateur Niveau 2',
            permissions: {
                purchases: {
                    actions: ['view', 'approve_n2'],
                    restrictions: {
                        maxAmountToApprove: 50000,
                        minAmountToApprove: 10000
                    }
                }
            }
        },

        APPROBATEUR_N3: {
            roleLabel: 'Approbateur Niveau 3',
            permissions: {
                purchases: {
                    actions: ['view', 'approve_n3'],
                    restrictions: {
                        minAmountToApprove: 50000
                    }
                }
            }
        },

        // === MAGASIN ===
        MAGASINIER: {
            roleLabel: 'Magasinier',
            permissions: {
                stock: {
                    actions: ['view', 'receive', 'ship', 'transfer', 'adjust_minor', 'count'], // Already has ship in my previous code reading but let's be sure it works
                    restrictions: {
                        canModifyCosts: false,
                        maxAdjustmentValue: 1000
                    }
                },
                purchases: {
                    actions: ['view'],
                    restrictions: {}
                },
                sales: {
                    actions: ['view'],
                    restrictions: {}
                }
            }
        },

        CONTROLEUR_STOCKS: {
            roleLabel: 'Contrôleur de Stocks',
            permissions: {
                stock: {
                    actions: ['view', 'validate_adjustment', 'validate_inventory'],
                    restrictions: {}
                }
            }
        },

        // === VENTES ===
        COMMERCIAL: {
            roleLabel: 'Commercial',
            permissions: {
                sales: {
                    actions: ['view', 'create', 'update', 'validate'],
                    restrictions: {
                        maxDiscount: 10,
                        requiresApprovalAbove: 5000
                    }
                },
                customers: {
                    actions: ['view', 'create', 'update'],
                    restrictions: {}
                },
                stock: {
                    actions: ['view'],
                    restrictions: {}
                }
            }
        },

        VENDEUR: {
            roleLabel: 'Vendeur',
            permissions: {
                sales: {
                    actions: ['view', 'create'],
                    restrictions: {
                        maxDiscount: 5,
                        maxOrderAmount: 5000
                    }
                },
                customers: {
                    actions: ['view'],
                    restrictions: {}
                },
                stock: {
                    actions: ['view'],
                    restrictions: {}
                }
            }
        }
    };

    /**
     * Assigne un template de rôle à un utilisateur
     * @param {Object} user - Instance User Sequelize
     * @param {string} roleKey - Clé du template (ACHETEUR, MAGASINIER, etc.)
     * @returns {Object} User avec permissions et roleLabel assignés
     */
    static assignRoleTemplate(user, roleKey) {
        const template = this.ROLE_TEMPLATES[roleKey];

        if (!template) {
            throw new Error(`Role template '${roleKey}' not found`);
        }

        user.permissions = template.permissions;
        user.roleLabel = template.roleLabel;
        user.roleCode = roleKey; // Pour référence legacy

        logger.info(`Assigned role template '${roleKey}' (${template.roleLabel}) to user ${user.email}`);

        return user;
    }

    /**
     * Vérifie si un utilisateur a une action spécifique
     * @param {Object} user - Objet user avec permissions
     * @param {string} module - Module (purchases, sales, stock, etc.)
     * @param {string} action - Action (view, create, approve, etc.)
     * @returns {boolean}
     */
    static hasAction(user, module, action) {
        if (!user || !user.permissions) return false;

        const modulePerms = user.permissions[module];
        if (!modulePerms || !modulePerms.actions) return false;

        return modulePerms.actions.includes(action);
    }

    /**
     * Récupère les restrictions d'un utilisateur pour un module
     * @param {Object} user - Objet user avec permissions
     * @param {string} module - Module
     * @returns {Object} Restrictions ou {}
     */
    static getRestrictions(user, module) {
        if (!user || !user.permissions) return {};

        const modulePerms = user.permissions[module];
        return modulePerms?.restrictions || {};
    }

    /**
     * Vérifie une restriction spécifique
     * @param {Object} user - Objet user
     * @param {string} module - Module
     * @param {string} restrictionKey - Clé de restriction
     * @param {*} value - Valeur à tester
     * @returns {Object} { allowed: boolean, reason: string }
     */
    static checkRestriction(user, module, restrictionKey, value) {
        const restrictions = this.getRestrictions(user, module);
        const limitValue = restrictions[restrictionKey];

        // Si pas de restriction définie, autorisé
        if (limitValue === undefined || limitValue === null) {
            return { allowed: true, reason: null };
        }

        // Vérifications selon le type de restriction
        switch (restrictionKey) {
            case 'maxAmount':
            case 'maxAmountToApprove':
            case 'maxOrderAmount':
            case 'maxAdjustmentValue':
                if (value > limitValue) {
                    return {
                        allowed: false,
                        reason: `Montant ${value}€ dépasse la limite autorisée (${limitValue}€)`
                    };
                }
                break;

            case 'minAmountToApprove':
                if (value < limitValue) {
                    return {
                        allowed: false,
                        reason: `Montant ${value}€ inférieur au minimum requis (${limitValue}€)`
                    };
                }
                break;

            case 'maxDiscount':
                if (value > limitValue) {
                    return {
                        allowed: false,
                        reason: `Remise ${value}% dépasse le plafond autorisé (${limitValue}%)`
                    };
                }
                break;

            case 'canApproveOwn':
                if (limitValue === false && value === true) {
                    return {
                        allowed: false,
                        reason: 'Vous ne pouvez pas approuver vos propres documents'
                    };
                }
                break;

            case 'canModifyCosts':
                if (limitValue === false && value === true) {
                    return {
                        allowed: false,
                        reason: 'Vous n\'êtes pas autorisé à modifier les prix'
                    };
                }
                break;

            default:
                return { allowed: true, reason: null };
        }

        return { allowed: true, reason: null };
    }

    /**
     * Liste tous les templates disponibles
     * @returns {Array} Liste des rôles avec code, label et description
     */
    static listRoleTemplates() {
        return Object.keys(this.ROLE_TEMPLATES).map(key => ({
            code: key,
            label: this.ROLE_TEMPLATES[key].roleLabel,
            permissions: this.ROLE_TEMPLATES[key].permissions
        }));
    }
}

module.exports = PermissionService;
