import React, { useState } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, TextField, Grid
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';

const StockMovementList = () => {
    const [page, setPage] = useState(1);

    const { data: movementsData, isLoading } = useQuery({
        queryKey: ['stockMovements', page],
        queryFn: () => api.get('/stock/movements', { params: { page, limit: 20 } }).then(res => res.data)
    });

    const getMovementTypeDetails = (type) => {
        switch (type) {
            case 'reception': return { label: 'Réception (Achat)', color: 'success' };
            case 'delivery': return { label: 'Livraison (Vente)', color: 'warning' };
            case 'transfer_in': return { label: 'Transfert Entrant', color: 'info' };
            case 'transfer_out': return { label: 'Transfert Sortant', color: 'primary' };
            case 'adjustment': return { label: 'Ajustement', color: 'secondary' };
            default: return { label: type, color: 'default' };
        }
    };

    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>Historique des Mouvements</Typography>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Date / Heure</TableCell>
                            <TableCell>Code Mvt</TableCell>
                            <TableCell>Article</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell align="right">Qté</TableCell>
                            <TableCell>Doc Ref</TableCell>
                            <TableCell>Valorisation (CUMP)</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {movementsData?.data?.map((mvt) => {
                            const type = getMovementTypeDetails(mvt.movementType);
                            return (
                                <TableRow key={mvt.id}>
                                    <TableCell>{new Date(mvt.movementDate).toLocaleString()}</TableCell>
                                    <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{mvt.code}</TableCell>
                                    <TableCell fontWeight="medium">{mvt.Article?.name}</TableCell>
                                    <TableCell>
                                        <Chip label={type.label} color={type.color} size="small" variant="outlined" />
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', color: mvt.quantity > 0 ? 'success.main' : 'error.main' }}>
                                        {mvt.quantity > 0 ? `+${mvt.quantity}` : mvt.quantity}
                                    </TableCell>
                                    <TableCell>{mvt.documentRef || 'N/A'}</TableCell>
                                    <TableCell>
                                        {mvt.newWeightedCost ? `${parseFloat(mvt.newWeightedCost).toLocaleString()} Ar` : '-'}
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

export default StockMovementList;
