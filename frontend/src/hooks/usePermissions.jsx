import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

/**
 * Context pour les permissions utilisateur
 * Phase 2: Frontend permission system
 */
const PermissionContext = createContext(null);

/**
 * Provider pour les permissions
 * Charge les permissions de l'utilisateur au montage
 */
export const PermissionProvider = ({ children }) => {
    const { user } = useAuth();
    const [permissions, setPermissions] = useState(null);
    const [roleLabel, setRoleLabel] = useState(null);
    const [loading, setLoading] = useState(true);

    // Recharger les permissions quand l'utilisateur change (login/logout)
    useEffect(() => {
        if (user) {
            loadPermissions();
        } else {
            setPermissions(null);
            setRoleLabel(null);
            setLoading(false);
        }
    }, [user]);

    const loadPermissions = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setLoading(false);
                return;
            }

            // Récupérer les permissions depuis le backend
            // api instance has baseURL /api/v1 configured usually
            const response = await api.get('/auth/me');

            const userData = response.data.data;
            setPermissions(userData.permissions || {});
            setRoleLabel(userData.roleLabel || null);
        } catch (error) {
            console.error('Error loading permissions:', error);
            setPermissions({});
        } finally {
            setLoading(false);
        }
    };

    /**
     * Vérifie si l'utilisateur a une action spécifique
     * @param {string} module - Module (purchases, sales, stock, etc.)
     * @param {string} action - Action (view, create, approve, etc.)
     * @returns {boolean}
     */
    const hasAction = (module, action) => {
        if (!permissions || !permissions[module]) return false;
        const actions = permissions[module].actions || [];
        return actions.includes(action);
    };

    /**
     * Vérifie si l'utilisateur a AU MOINS UNE des actions
     * @param {string} module - Module
     * @param {string[]} actions - Array of actions
     * @returns {boolean}
     */
    const hasAnyAction = (module, actions) => {
        return actions.some(action => hasAction(module, action));
    };

    /**
     * Récupère les restrictions pour un module
     * @param {string} module - Module
     * @returns {Object} Restrictions ou {}
     */
    const getRestrictions = (module) => {
        if (!permissions || !permissions[module]) return {};
        return permissions[module].restrictions || {};
    };

    /**
     * Vérifie si l'utilisateur a accès à un module (au moins view)
     * @param {string} module - Module
     * @returns {boolean}
     */
    const hasModuleAccess = (module) => {
        if (!permissions || !permissions[module]) return false;
        return permissions[module].actions && permissions[module].actions.length > 0;
    };

    const value = {
        permissions,
        roleLabel,
        loading,
        hasAction,
        hasAnyAction,
        getRestrictions,
        hasModuleAccess,
        reload: loadPermissions
    };

    return (
        <PermissionContext.Provider value={value}>
            {children}
        </PermissionContext.Provider>
    );
};

/**
 * Hook pour accéder aux permissions
 * @returns {Object} Permission utilities
 */
export const usePermissions = () => {
    const context = useContext(PermissionContext);

    if (!context) {
        throw new Error('usePermissions must be used within PermissionProvider');
    }

    return context;
};
