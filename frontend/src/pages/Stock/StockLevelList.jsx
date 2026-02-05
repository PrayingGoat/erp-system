import React, { useState } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, TextField, MenuItem, Grid
} from '@mui/material';
import { Sync as SyncIcon, TransferWithinAStation as TransferIcon } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';

const StockLevelList = () => {
    const navigate = useNavigate();
    const [warehouseId, setWarehouseId] = useState('');

    const { data: warehouses } = useQuery({
        queryKey: ['warehouses'],
        queryFn: () => api.get('/stock/warehouses').then(res => res.data.data)
    });

    const { data: levels, isLoading, refetch } = useQuery({
        queryKey: ['stockLevels', warehouseId],
        queryFn: () => api.get('/stock/levels', { params: { warehouseId } }).then(res => res.data.data)
    });

    const getStockStatus = (qty, reorder) => {
        if (qty <= 0) return { label: 'Rupture', color: 'error' };
        if (qty <= (reorder || 10)) return { label: 'Alerte', color: 'warning' };
        return { label: 'En Stock', color: 'success' };
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">État des Stocks</Typography>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<SyncIcon />}
                        onClick={() => refetch()}
                        sx={{ mr: 2 }}
                    >
                        Actualiser
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<TransferIcon />}
                        onClick={() => navigate('/stock/adjust')}
                        sx={{ mr: 2 }}
                    >
                        Ajout Manuel
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<TransferIcon />}
                        onClick={() => navigate('/stock/transfers/new')}
                    >
                        Nouveau Transfert
                    </Button>
                </Box>
            </Box>

            <Paper sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            select
                            fullWidth
                            label="Filtrer par Entrepôt"
                            value={warehouseId}
                            onChange={(e) => setWarehouseId(e.target.value)}
                        >
                            <MenuItem value="">Tous les entrepôts</MenuItem>
                            {warehouses?.map(w => (
                                <MenuItem key={w.id} value={w.id}>{w.name} ({w.code})</MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                </Grid>
            </Paper>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Article</TableCell>
                            <TableCell>Code</TableCell>
                            <TableCell>Lot</TableCell>
                            <TableCell>Expiration</TableCell>
                            <TableCell>Entrepôt</TableCell>
                            <TableCell align="right">Physique</TableCell>
                            <TableCell align="right">Réservé</TableCell>
                            <TableCell align="right">Disponible</TableCell>
                            <TableCell>Statut</TableCell>
                            <TableCell>Dernier Mouvement</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {levels?.map((lv) => {
                            const available = lv.quantityOnHand - lv.quantityReserved;
                            const status = getStockStatus(available, lv.reorderLevel);
                            return (
                                <TableRow key={lv.id}>
                                    <TableCell sx={{ fontWeight: 'medium' }}>{lv.Article?.name}</TableCell>
                                    <TableCell>{lv.Article?.code}</TableCell>
                                    <TableCell>
                                        {lv.batchNumber ? <Chip label={lv.batchNumber} size="small" variant="outlined" /> : '-'}
                                    </TableCell>
                                    <TableCell sx={{
                                        color: lv.batchInfo?.expiryDate && new Date(lv.batchInfo.expiryDate) < new Date() ? 'error.main' : 'inherit',
                                        fontWeight: lv.batchInfo?.expiryDate && new Date(lv.batchInfo.expiryDate) < new Date() ? 'bold' : 'normal'
                                    }}>
                                        {lv.batchInfo?.expiryDate ? new Date(lv.batchInfo.expiryDate).toLocaleDateString() : '-'}
                                    </TableCell>
                                    <TableCell>{lv.Warehouse?.name}</TableCell>
                                    <TableCell align="right">{parseFloat(lv.quantityOnHand).toLocaleString()}</TableCell>
                                    <TableCell align="right">{parseFloat(lv.quantityReserved).toLocaleString()}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                        {available.toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={status.label} color={status.color} size="small" />
                                    </TableCell>
                                    <TableCell>
                                        {lv.lastMovementAt ? new Date(lv.lastMovementAt).toLocaleString() : 'N/A'}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default StockLevelList;
