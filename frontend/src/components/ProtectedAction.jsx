import { usePermissions } from '../hooks/usePermissions';

/**
 * Composant pour protéger les actions selon les permissions
 * Phase 2: Frontend permission system
 * 
 * @param {Object} props
 * @param {string} props.module - Module (purchases, sales, stock, etc.)
 * @param {string} props.action - Action requise (view, create, etc.)
 * @param {React.ReactNode} props.children - Contenu à afficher si autorisé
 * @param {React.ReactNode} props.fallback - Optionnel: contenu si non autorisé
 */
export const ProtectedAction = ({ module, action, children, fallback = null }) => {
    const { hasAction, loading } = usePermissions();

    // Pendant le chargement, ne rien afficher
    if (loading) {
        return null;
    }

    // Vérifier la permission
    if (!hasAction(module, action)) {
        return fallback;
    }

    return children;
};

/**
 * Composant pour afficher selon l'accès à un module
 * @param {Object} props
 * @param {string} props.module - Module
 * @param {React.ReactNode} props.children - Contenu à afficher
 */
export const ProtectedModule = ({ module, children, fallback = null }) => {
    const { hasModuleAccess, loading } = usePermissions();

    if (loading) {
        return null;
    }

    if (!hasModuleAccess(module)) {
        return fallback;
    }

    return children;
};

/**
 * HOC pour protéger une page entière
 * @param {React.Component} Component - Composant à protéger
 * @param {string} module - Module requis
 * @param {string} action - Action requise
 */
export const withPermission = (Component, module, action) => {
    return (props) => {
        const { hasAction, loading } = usePermissions();

        if (loading) {
            return (
                <div className="flex items-center justify-center h-screen">
                    <div className="text-gray-500">Chargement...</div>
                </div>
            );
        }

        if (!hasAction(module, action)) {
            return (
                <div className="flex items-center justify-center h-screen">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-700 mb-2">
                            Accès non autorisé
                        </h2>
                        <p className="text-gray-500">
                            Vous n'avez pas les permissions pour accéder à cette page.
                        </p>
                    </div>
                </div>
            );
        }

        return <Component {...props} />;
    };
};
