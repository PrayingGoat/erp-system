import React, { useEffect, useState } from 'react'; // Added useEffect/useState
import api from '../api/axios';
import { Grid, Paper, Typography, Box, CircularProgress, Button } from '@mui/material';
import { AttachMoney, Inventory, ShoppingCart, Warning, LockOpen, Lock } from '@mui/icons-material';
import { useSnackbar } from 'notistack';

const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', height: '100%', position: 'relative' }}>
        <Box sx={{ p: 2, borderRadius: '50%', bgcolor: `${color}.light`, color: `${color}.main`, mr: 2 }}>
            {icon}
        </Box>
        <Box>
            <Typography variant="body2" color="text.secondary">{title}</Typography>
            <Typography variant="h5" fontWeight="bold">{value}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
        </Box>
    </Paper>
);

const Dashboard = () => {
    const { enqueueSnackbar } = useSnackbar();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/stats');
                setStats(response.data.data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const handleCloseMonth = async () => {
        if (!window.confirm(`Êtes-vous sûr de vouloir CLÔTURER la période de ${stats?.currentPeriodLabel} ?\nCette action est irréversible et bloquera tous les mouvements de stock sur ce mois.`)) {
            return;
        }

        try {
            const today = new Date();
            await api.post('/stock/periods/close', {
                month: today.getMonth() + 1,
                year: today.getFullYear()
            });
            enqueueSnackbar(`Période ${stats?.currentPeriodLabel} clôturée avec succès`, { variant: 'success' });
            // Refresh stats
            const response = await api.get('/dashboard/stats');
            setStats(response.data.data);
        } catch (error) {
            console.error('Failed to close period', error);
            enqueueSnackbar(error.response?.data?.message || 'Erreur lors de la clôture', { variant: 'error' });
        }
    };

    const handleReopenMonth = async () => {
        if (!window.confirm(`Êtes-vous sûr de vouloir ROUVRIR la période de ${stats?.currentPeriodLabel} ?\nCela permettra à nouveau les mouvements de stock sur ce mois.`)) {
            return;
        }

        try {
            const today = new Date();
            await api.post('/stock/periods/reopen', {
                month: today.getMonth() + 1,
                year: today.getFullYear()
            });
            enqueueSnackbar(`Période ${stats?.currentPeriodLabel} réouverte avec succès`, { variant: 'success' });
            // Refresh stats
            const response = await api.get('/dashboard/stats');
            setStats(response.data.data);
        } catch (error) {
            console.error('Failed to reopen period', error);
            enqueueSnackbar(error.response?.data?.message || 'Erreur lors de la réouverture', { variant: 'error' });
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Tableau de Bord</Typography>
                {stats?.currentPeriodStatus === 'open' ? (
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<Lock />}
                        onClick={handleCloseMonth}
                    >
                        Clôturer {stats?.currentPeriodLabel}
                    </Button>
                ) : (
                    <Button
                        variant="outlined"
                        color="success"
                        startIcon={<LockOpen />}
                        onClick={handleReopenMonth}
                    >
                        Rouvrir {stats?.currentPeriodLabel}
                    </Button>
                )}
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="CA du Mois"
                        value={`${stats?.salesTurnover?.toLocaleString()} Ar`}
                        icon={<AttachMoney />}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Valeur de Stock"
                        value={`${stats?.stockValue?.toLocaleString()} Ar`}
                        icon={<Inventory />}
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Période de Stock"
                        value={stats?.currentPeriodStatus === 'closed' ? 'Clôturée' : 'Ouverte'}
                        subtitle={stats?.currentPeriodLabel}
                        icon={stats?.currentPeriodStatus === 'closed' ? <Lock color="error" /> : <LockOpen color="success" />}
                        color={stats?.currentPeriodStatus === 'closed' ? 'error' : 'success'}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Alertes Stock"
                        value={stats?.lowStockAlerts}
                        icon={<Warning />}
                        color="error"
                    />
                </Grid>
            </Grid>

            {/* TODO: Add Recent Activity Table here */}
        </Box>
    );
};

export default Dashboard;
