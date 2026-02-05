import React, { useState } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip
} from '@mui/material';
import {
    Visibility as ViewIcon,
    CheckCircle as ValidateIcon,
    FileDownload as DownloadIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useSnackbar } from 'notistack';
import { usePermissions } from '../../hooks/usePermissions';
import { format } from 'date-fns';

const InvoiceList = () => {
    const { enqueueSnackbar } = useSnackbar();
    const { hasAction } = usePermissions();

    const { data: invoices, isLoading, refetch } = useQuery({
        queryKey: ['invoices'],
        queryFn: () => api.get('/finance/invoices').then(res => res.data.data)
    });

    const handleValidate = async (id) => {
        if (!window.confirm('Valider cette facture ? Elle sera envoyée en comptabilité.')) return;
        try {
            await api.post(`/finance/invoices/${id}/validate`);
            enqueueSnackbar('Facture validée avec succès', { variant: 'success' });
            refetch();
        } catch (error) {
            enqueueSnackbar(error.response?.data?.message || 'Erreur de validation', { variant: 'error' });
        }
    };

    const handleDownloadPdf = async (invoice) => {
        try {
            const response = await api.get(`/finance/invoices/${invoice.id}/pdf`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Facture_${invoice.code}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Erreur lors du téléchargement du PDF', { variant: 'error' });
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft': return 'default';
            case 'validated': return 'primary';
            case 'paid': return 'success';
            case 'partially_paid': return 'warning';
            case 'overdue': return 'error';
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    if (isLoading) return <Typography>Chargement des factures...</Typography>;

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Factures Clients</Typography>
            </Box>

            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Référence</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Client</TableCell>
                                <TableCell align="right">Montant Total</TableCell>
                                <TableCell align="center">Statut</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {invoices?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">Aucune facture trouvée</TableCell>
                                </TableRow>
                            )}
                            {invoices?.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{invoice.code}</TableCell>
                                    <TableCell>{format(new Date(invoice.invoiceDate), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell>{invoice.Customer?.name}</TableCell>
                                    <TableCell align="right">{parseFloat(invoice.totalAmount).toLocaleString()} Ar</TableCell>
                                    <TableCell align="center">
                                        <Chip
                                            label={invoice.status.toUpperCase()}
                                            color={getStatusColor(invoice.status)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Tooltip title="Voir détails">
                                            <IconButton size="small" color="primary">
                                                <ViewIcon />
                                            </IconButton>
                                        </Tooltip>

                                        {invoice.status === 'draft' && hasAction('finance', 'validate') && (
                                            <Tooltip title="Valider la facture">
                                                <IconButton
                                                    size="small"
                                                    color="success"
                                                    onClick={() => handleValidate(invoice.id)}
                                                >
                                                    <ValidateIcon />
                                                </IconButton>
                                            </Tooltip>
                                        )}

                                        <Tooltip title="Télécharger PDF">
                                            <IconButton size="small" onClick={() => handleDownloadPdf(invoice)}>
                                                <DownloadIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default InvoiceList;
