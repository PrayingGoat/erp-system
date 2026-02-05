import React, { useState } from 'react';
import {
    Box, Typography, Button, Paper, Tabs, Tab,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Chip, IconButton, Tooltip
} from '@mui/material';
import {
    Add as AddIcon,
    Visibility as ViewIcon,
    CheckCircle as ApproveIcon,
    LocalShipping as ReceiptIcon,
    Send as SendIcon,
    ShoppingCart as OrderIcon,
    Business as SupplierIcon,
    Cancel as RejectIcon,
    Verified as ValidateIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { useSnackbar } from 'notistack';

const PurchaseList = () => {
    const { hasAction, hasModuleAccess } = usePermissions();
    const { enqueueSnackbar } = useSnackbar();
    const [tabValue, setTabValue] = useState(0);
    const navigate = useNavigate();

    const { data: requests, isLoading: loadingRequests } = useQuery({
        queryKey: ['purchaseRequests'],
        queryFn: () => api.get('/purchases/requests').then(res => res.data.data),
        enabled: hasAction('purchases', 'view')
    });

    const { data: orders, isLoading: loadingOrders } = useQuery({
        queryKey: ['purchaseOrders'],
        queryFn: () => api.get('/purchases/orders').then(res => res.data.data),
        enabled: hasAction('purchases', 'view')
    });

    const { data: receptions, isLoading: loadingReceptions } = useQuery({
        queryKey: ['receptions'],
        queryFn: () => api.get('/purchases/receptions').then(res => res.data.data),
        enabled: hasModuleAccess('stock') // Receptions require stock view
    });

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleSubmit = async (id) => {
        try {
            await api.post(`/purchases/requests/${id}/submit`);
            enqueueSnackbar('Demande soumise pour approbation', { variant: 'success' });
            // Refresh logic needs query client, but simple reload works for MVP
            window.location.reload();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Erreur lors de la soumission', { variant: 'error' });
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.post(`/purchases/requests/${id}/approve`, { comment: 'Approuvé via liste rapide' });
            enqueueSnackbar('Demande approuvée avec succès', { variant: 'success' });
            window.location.reload();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Erreur lors de la transformation', { variant: 'error' });
        }
    };

    const handleOrderSubmit = async (id) => {
        try {
            await api.post(`/purchases/orders/${id}/submit`);
            enqueueSnackbar('BC soumis pour validation', { variant: 'success' });
            window.location.reload();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Erreur: ' + error.response?.data?.message, { variant: 'error' });
        }
    };

    const handleOrderValidate = async (id) => {
        try {
            await api.post(`/purchases/orders/${id}/validate`);
            enqueueSnackbar('BC validé et envoyé', { variant: 'success' });
            window.location.reload();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Erreur: ' + error.response?.data?.message, { variant: 'error' });
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft': return 'default';
            case 'waiting_validation': return 'secondary'; // New color for waiting validation
            case 'pending_approval': return 'warning';
            case 'approved': return 'success';
            case 'rejected': return 'error';
            case 'confirmed': return 'primary';
            case 'received': return 'success';
            case 'partially_received': return 'info';
            default: return 'default';
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Gestion des Achats</Typography>
                {hasAction('purchases', 'create') && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate(tabValue === 0 ? '/purchases/requests/new' : '/purchases/orders/new')}
                    >
                        {tabValue === 0 ? 'Nouvelle Demande (DA)' : 'Nouveau Bon de Commande (BC)'}
                    </Button>
                )}
            </Box>

            <Paper sx={{ width: '100%', mb: 2 }}>
                <Tabs value={tabValue} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    {hasAction('purchases', 'view') && <Tab label="Demandes d'Achat (DA)" />}
                    {hasAction('purchases', 'view') && <Tab label="Bons de Commande (BC)" />}
                    {hasModuleAccess('stock') && <Tab label="Bons de Réception (BR)" />}
                </Tabs>

                <Box sx={{ p: 2 }}>
                    {tabValue === 0 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Code</TableCell>
                                        <TableCell>Demandeur</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Statut</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {requests?.map((req) => (
                                        <TableRow key={req.id}>
                                            <TableCell fontWeight="medium">{req.code}</TableCell>
                                            <TableCell>{req.requester?.firstName} {req.requester?.lastName}</TableCell>
                                            <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Chip label={req.status} size="small" color={getStatusColor(req.status)} />
                                            </TableCell>
                                            <TableCell align="right">
                                                <Tooltip title="Voir détails">
                                                    <IconButton size="small"><ViewIcon /></IconButton>
                                                </Tooltip>
                                                {req.status === 'draft' && hasAction('purchases', 'update') && (
                                                    <Tooltip title="Soumettre pour approbation">
                                                        <IconButton size="small" color="primary" onClick={() => handleSubmit(req.id)}>
                                                            <SendIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                                {req.status === 'pending_approval' && (hasAction('purchases', 'approve_n1') || hasAction('purchases', 'approve_all')) && (
                                                    <Tooltip title="Approuver">
                                                        <IconButton
                                                            size="small"
                                                            color="success"
                                                            onClick={() => handleApprove(req.id)}
                                                        >
                                                            <ApproveIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {tabValue === 1 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Code</TableCell>
                                        <TableCell>Fournisseur</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Montant Total</TableCell>
                                        <TableCell>Statut</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {orders?.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell fontWeight="medium">{order.code}</TableCell>
                                            <TableCell>{order.Supplier?.name}</TableCell>
                                            <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                            <TableCell>{order.totalAmount?.toLocaleString()} Ar</TableCell>
                                            <TableCell>
                                                <Chip label={order.status} size="small" color={getStatusColor(order.status)} />
                                            </TableCell>
                                            <TableCell align="right">
                                                <Tooltip title="Voir détails">
                                                    <IconButton size="small"><ViewIcon /></IconButton>
                                                </Tooltip>
                                                {/* Actions BC */}
                                                {order.status === 'draft' && hasAction('purchases', 'submit_order') && (
                                                    <Tooltip title="Soumettre pour validation DAF">
                                                        <IconButton size="small" color="primary" onClick={() => handleOrderSubmit(order.id)}>
                                                            <SendIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                                {order.status === 'waiting_validation' && hasAction('purchases', 'validate_order') && (
                                                    <Tooltip title="Valider le BC (Visa Finance)">
                                                        <IconButton size="small" color="secondary" onClick={() => handleOrderValidate(order.id)}>
                                                            <ValidateIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                                {['sent', 'partial_receipt'].includes(order.status) && hasAction('stock', 'receive') && (
                                                    <Tooltip title="Réceptionner la marchandise">
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() => navigate(`/purchases/receptions/new?orderId=${order.id}`)}
                                                        >
                                                            <ReceiptIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {tabValue === 2 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Code</TableCell>
                                        <TableCell>BC Source</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Entrepôt</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {receptions?.map((rec) => (
                                        <TableRow key={rec.id}>
                                            <TableCell fontWeight="medium">{rec.code}</TableCell>
                                            <TableCell>{rec.PurchaseOrder?.code}</TableCell>
                                            <TableCell>{new Date(rec.createdAt).toLocaleDateString()}</TableCell>
                                            <TableCell>{rec.Warehouse?.name}</TableCell>
                                            <TableCell align="right">
                                                <Tooltip title="Voir détails">
                                                    <IconButton size="small"><ViewIcon /></IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>
            </Paper>
        </Box>
    );
};

export default PurchaseList;
