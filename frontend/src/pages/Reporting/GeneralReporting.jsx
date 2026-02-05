import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import api from '../../api/axios';
import KPICard from '../../components/Common/KPICard';
import TrendChart from '../../components/Common/TrendChart';

// Mock data for charts (Wait for history endpoint implementation)
const mockTrendData = [
    { name: 'Jan', value: 4000 },
    { name: 'Fév', value: 3000 },
    { name: 'Mar', value: 2000 },
    { name: 'Avr', value: 2780 },
    { name: 'Mai', value: 1890 },
    { name: 'Juin', value: 2390 },
    { name: 'Juil', value: 3490 },
];

const GeneralReporting = () => {
    const [kpis, setKpis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchKPIs = async () => {
            try {
                const response = await api.get('/reporting/direction');
                setKpis(response.data.data);
            } catch (err) {
                console.error('Error fetching direction KPIs:', err);
                setError('Impossible de charger les données du rapport.');
            } finally {
                setLoading(false);
            }
        };

        fetchKPIs();
    }, []);

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>;

    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
                Rapport de Direction Générale
            </Typography>

            <Grid container spacing={3}>
                {/* 1. KEY METRICS ROW */}
                <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                        title="Chiffre d'Affaires"
                        value={kpis?.turnover || 0}
                        unit="Ar"
                        evolution={12.5} // Mock stats for now
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                        title="Marge Brute"
                        value={kpis?.grossMargin || 0}
                        unit="Ar"
                        evolution={-2.4}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                        title="Taux de Marge"
                        value={kpis?.marginRate?.toFixed(1) || 0}
                        unit="%"
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <KPICard
                        title="Rotation Stock"
                        value={kpis?.turnoverRate?.toFixed(2) || 0}
                        unit="x"
                        color="warning"
                    />
                </Grid>

                {/* 2. CHARTS ROW */}
                <Grid item xs={12} md={8}>
                    <TrendChart
                        title="Évolution du Chiffre d'Affaires"
                        data={mockTrendData}
                        color="#1976d2"
                    />
                </Grid>

                <Grid item xs={12} md={4}>
                    <KPICard
                        title="Valeur Stock Actuelle"
                        value={kpis?.stockValue || 0}
                        unit="Ar"
                        evolution={5.0} // Mock
                        color="info"
                    />
                    <Box sx={{ mt: 3 }}>
                        <KPICard
                            title="Coût des Ventes (COGS)"
                            value={kpis?.costOfGoodsSold || 0}
                            unit="Ar"
                            color="error"
                        />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default GeneralReporting;
