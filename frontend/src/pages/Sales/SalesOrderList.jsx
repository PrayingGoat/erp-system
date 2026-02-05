import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Chip
} from '@mui/material';
import { Add as AddIcon, Visibility as ViewIcon, CheckCircle as ApproveIcon, Cancel as RejectIcon, Block as CancelIcon, Receipt as InvoiceIcon } from '@mui/icons-material';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { format } from 'date-fns';
import { usePermissions } from '../../hooks/usePermissions';

const SalesOrderList = () => {
    const [orders, setOrders] = useState([]);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { hasAction } = usePermissions();

    const fetchOrders = async () => {
        try {
            const response = await api.get('/sales/orders');
            setOrders(response.data.data);
        } catch (error) {
            console.error('Error fetching orders', error);
            enqueueSnackbar('Erreur de chargement des commandes', { variant: 'error' });
        }
    };

    const handleApproveDiscount = async (id) => {
        if (!window.confirm('Approuver cette remise exceptionnelle ?')) return;
        try {
            await api.post(`/sales/orders/${id}/approve-discount`, { justification: 'Approuvé par responsable' });
            enqueueSnackbar('Remise approuvée et commande confirmée', { variant: 'success' });
            fetchOrders();
        } catch (error) {
            enqueueSnackbar(error.response?.data?.message || 'Erreur', { variant: 'error' });
        }
    };

    const handleRejectDiscount = async (id) => {
        const reason = window.prompt('Raison du refus :');
        if (reason === null) return;
        try {
            await api.post(`/sales/orders/${id}/reject-discount`, { reason });
            enqueueSnackbar('Remise refusée - Commande annulée', { variant: 'info' });
            fetchOrders();
        } catch (error) {
            enqueueSnackbar(error.response?.data?.message || 'Erreur', { variant: 'error' });
        }
    };

    const handleCancelOrder = async (id) => {
        if (!window.confirm('Voulez-vous vraiment annuler cette commande ? Le stock réservé sera libéré.')) return;
        try {
            await api.post(`/sales/orders/${id}/cancel`);
            enqueueSnackbar('Commande annulée et stock libéré', { variant: 'success' });
            fetchOrders();
        } catch (error) {
            enqueueSnackbar(error.response?.data?.message || 'Erreur', { variant: 'error' });
        }
    };

    const handleGenerateInvoice = async (id) => {
        try {
            await api.post('/finance/invoices/generate-from-sale', { orderId: id });
            enqueueSnackbar('Facture générée avec succès', { variant: 'success' });
            fetchOrders();
            navigate('/finance/invoices');
        } catch (error) {
            enqueueSnackbar(error.response?.data?.message || 'Erreur de facturation', { variant: 'error' });
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft': return 'default';
            case 'confirmed': return 'success';
            case 'pending_discount_approval': return 'warning';
            case 'shipped': return 'info';
            case 'delivered': return 'success';
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Commandes Clients</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/sales/new')}>
                    Nouvelle Commande
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Référence</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Client</TableCell>
                            <TableCell align="right">Total TTC</TableCell>
                            <TableCell align="center">Statut</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {orders.map((order) => (
                            <TableRow key={order.id}>
                                <TableCell sx={{ fontWeight: 'bold' }}>{order.code}</TableCell>
                                <TableCell>
                                    {order.orderDate ? format(new Date(order.orderDate), 'dd/MM/yyyy') : format(new Date(order.createdAt), 'dd/MM/yyyy')}
                                </TableCell>
                                <TableCell>{order.Customer?.name || 'Client inconnu'}</TableCell>
                                <TableCell align="right">{parseFloat(order.totalAmount || 0).toLocaleString()} Ar</TableCell>
                                <TableCell align="center">
                                    <Chip
                                        label={order.status === 'pending_discount_approval' ? 'Attente Remise' : order.status}
                                        color={getStatusColor(order.status)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell align="center">
                                    <IconButton size="small" color="primary" onClick={() => navigate(`/sales/${order.id}`)} title="Détails">
                                        <ViewIcon />
                                    </IconButton>

                                    {order.status === 'pending_discount_approval' && hasAction('sales', 'approve_discount') && (
                                        <>
                                            <IconButton size="small" color="success" onClick={() => handleApproveDiscount(order.id)} title="Approuver remise">
                                                <ApproveIcon />
                                            </IconButton>
                                            <IconButton size="small" color="error" onClick={() => handleRejectDiscount(order.id)} title="Refuser remise">
                                                <RejectIcon />
                                            </IconButton>
                                        </>
                                    )}

                                    {['confirmed', 'shipped'].includes(order.status) && hasAction('finance', 'create') && (
                                        <IconButton size="small" color="secondary" onClick={() => handleGenerateInvoice(order.id)} title="Générer Facture">
                                            <InvoiceIcon />
                                        </IconButton>
                                    )}

                                    {['draft', 'confirmed', 'pending_discount_approval'].includes(order.status) && hasAction('sales', 'update') && (
                                        <IconButton size="small" color="warning" onClick={() => handleCancelOrder(order.id)} title="Annuler commande">
                                            <CancelIcon />
                                        </IconButton>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default SalesOrderList;
