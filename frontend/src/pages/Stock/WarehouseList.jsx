import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Chip
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Store as WarehouseIcon } from '@mui/icons-material';
import api from '../../api/axios';
import WarehouseForm from './WarehouseForm';
import { useSnackbar } from 'notistack';

const WarehouseList = () => {
    const [warehouses, setWarehouses] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentWarehouse, setCurrentWarehouse] = useState(null);
    const { enqueueSnackbar } = useSnackbar();

    const fetchWarehouses = async () => {
        try {
            const response = await api.get('/stock/warehouses');
            setWarehouses(response.data.data);
        } catch (error) {
            console.error('Error fetching warehouses', error);
            enqueueSnackbar('Erreur de chargement des entrepôts', { variant: 'error' });
        }
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const handleCreate = () => {
        setCurrentWarehouse(null);
        setOpenDialog(true);
    };

    const handleEdit = (warehouse) => {
        setCurrentWarehouse(warehouse);
        setOpenDialog(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer cet entrepôt ?')) {
            try {
                await api.delete(`/stock/warehouses/${id}`);
                enqueueSnackbar('Entrepôt supprimé', { variant: 'success' });
                fetchWarehouses();
            } catch (error) {
                enqueueSnackbar('Erreur lors de la suppression', { variant: 'error' });
            }
        }
    };

    const handleSubmit = async (values) => {
        console.log("Données envoyées :", values);
        try {
            if (currentWarehouse) {
                await api.put(`/stock/warehouses/${currentWarehouse.id}`, values);
                enqueueSnackbar('Entrepôt modifié avec succès', { variant: 'success' });
            } else {
                await api.post('/stock/warehouses', values);
                enqueueSnackbar('Entrepôt créé avec succès', { variant: 'success' });
            }
            setOpenDialog(false);
            fetchWarehouses();
        } catch (error) {
            console.log("Détails de l'erreur :", error);
            if (error.response) {
                console.log("Réponse serveur :", error.response.data);
                enqueueSnackbar(`Erreur: ${error.response.data.message || 'Erreur inconnue'}`, { variant: 'error' });
            } else {
                enqueueSnackbar('Erreur lors de l\'enregistrement', { variant: 'error' });
            }
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <WarehouseIcon fontSize="large" color="primary" />
                    <Typography variant="h4" fontWeight="bold">Entrepôts</Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                    Nouvel Entrepôt
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Code</TableCell>
                            <TableCell>Nom</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Adresse</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {warehouses.map((warehouse) => (
                            <TableRow key={warehouse.id}>
                                <TableCell>{warehouse.code}</TableCell>
                                <TableCell>{warehouse.name}</TableCell>
                                <TableCell>
                                    <Chip label={warehouse.type} size="small" />
                                </TableCell>
                                <TableCell>{warehouse.address}</TableCell>
                                <TableCell align="center">
                                    <IconButton color="primary" onClick={() => handleEdit(warehouse)}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" onClick={() => handleDelete(warehouse.id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <WarehouseForm
                open={openDialog}
                handleClose={() => setOpenDialog(false)}
                initialValues={currentWarehouse}
                onSubmit={handleSubmit}
            />
        </Box>
    );
};

export default WarehouseList;
