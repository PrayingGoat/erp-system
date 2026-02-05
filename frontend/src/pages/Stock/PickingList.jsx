import React, { useState } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
    Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
    LocalShipping as ShipIcon,
    Visibility as ViewIcon,
    CheckCircle as CheckIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useSnackbar } from 'notistack';
import { usePermissions } from '../../hooks/usePermissions';

const PickingList = () => {
    const { enqueueSnackbar } = useSnackbar();
    const { hasAction } = usePermissions();
    const [selectedOrder, setSelectedOrder] = useState(null);

    const { data: orders, isLoading, refetch } = useQuery({
        queryKey: ['pickingPending'],
        queryFn: () => api.get('/stock/picking/pending').then(res => res.data.data)
    });

    const handleValidatePicking = async (orderId) => {
        try {
            await api.post(`/stock/picking/${orderId}/validate`);
            enqueueSnackbar('Expédition validée et stock sorti avec succès', { variant: 'success' });
            setSelectedOrder(null);
            refetch();
        } catch (error) {
            console.error(error);
            enqueueSnackbar(error.response?.data?.message || 'Erreur lors du picking', { variant: 'error' });
        }
    };

    if (isLoading) return <Typography>Chargement des ordres de préparation...</Typography>;

    return (
        <Box>
            <Typography variant="h4" gutterBottom fontWeight="bold">
                Préparation de Commandes (Picking)
            </Typography>

            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Commande Client</TableCell>
                                <TableCell>Client</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Lignes</TableCell>
                                <TableCell align="right">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orders?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">Aucune commande en attente de préparation</TableCell>
                                </TableRow>
                            )}
                            {orders?.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell fontWeight="bold">{order.code}</TableCell>
                                    <TableCell>{order.Customer?.name}</TableCell>
                                    <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell>{order.lines?.length} articles</TableCell>
                                    <TableCell align="right">
                                        <Button
                                            variant="contained"
                                            color="secondary"
                                            size="small"
                                            startIcon={<ShipIcon />}
                                            onClick={() => setSelectedOrder(order)}
                                        >
                                            Préparer
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Modal de Confirmation Picking */}
            <Dialog open={!!selectedOrder} onClose={() => setSelectedOrder(null)} maxWidth="md" fullWidth>
                <DialogTitle>Validation du Picking - {selectedOrder?.code}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                        Veuillez confirmer que vous avez prélevé les quantités suivantes pour l'expédition.
                    </Typography>

                    <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Article</TableCell>
                                    <TableCell align="right">Quantité à prélever</TableCell>
                                    <TableCell align="right">Entrepôt</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {selectedOrder?.lines.map((line) => (
                                    <TableRow key={line.id}>
                                        <TableCell>{line.Article?.name} ({line.Article?.code})</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                            {parseFloat(line.quantity).toLocaleString()}
                                        </TableCell>
                                        <TableCell align="right">
                                            {/* Si on avait les noms d'entrepôt populate, on les afficherait ici */}
                                            {/* Pour l'instant on affiche l'ID ou 'Défaut' */}
                                            Entrepôt Principal
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSelectedOrder(null)}>Annuler</Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<CheckIcon />}
                        onClick={() => handleValidatePicking(selectedOrder.id)}
                    >
                        Confirmer Sortie de Stock et Expédition
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PickingList;
