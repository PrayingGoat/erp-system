import { useEffect } from 'react';
import { useSnackbar } from 'notistack';

const NotificationListener = () => {
    const { enqueueSnackbar } = useSnackbar();

    useEffect(() => {
        const handleAccessDenied = (event) => {
            enqueueSnackbar(event.detail, {
                variant: 'error',
                autoHideDuration: 6000,
                anchorOrigin: { vertical: 'top', horizontal: 'center' }
            });
        };

        window.addEventListener('access-denied', handleAccessDenied);

        return () => {
            window.removeEventListener('access-denied', handleAccessDenied);
        };
    }, [enqueueSnackbar]);

    return null; // Ce composant ne rend rien visuellement
};

export default NotificationListener;
