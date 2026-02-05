import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

const KPICard = ({ title, value, unit = '', evolution = null, color = 'primary' }) => {
    return (
        <Paper sx={{ p: 3, height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ position: 'absolute', top: 0, right: 0, p: 2, opacity: 0.1 }}>
                <TrendingUp sx={{ fontSize: 60, color: `${color}.main` }} />
            </Box>

            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {title}
            </Typography>

            <Typography variant="h4" fontWeight="bold" color={`${color}.main`}>
                {typeof value === 'number' ? value.toLocaleString() : value}
                <Typography component="span" variant="h6" sx={{ ml: 0.5, color: 'text.secondary' }}>
                    {unit}
                </Typography>
            </Typography>

            {evolution !== null && (
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                    {evolution >= 0 ? (
                        <TrendingUp color="success" fontSize="small" />
                    ) : (
                        <TrendingDown color="error" fontSize="small" />
                    )}
                    <Typography
                        variant="body2"
                        color={evolution >= 0 ? 'success.main' : 'error.main'}
                        sx={{ ml: 0.5, fontWeight: 'medium' }}
                    >
                        {Math.abs(evolution).toFixed(1)}% vs M-1
                    </Typography>
                </Box>
            )}
        </Paper>
    );
};

export default KPICard;
