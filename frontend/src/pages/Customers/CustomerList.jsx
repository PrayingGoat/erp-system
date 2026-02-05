import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import api from '../../api/axios';
import CustomerForm from './CustomerForm';
import { useSnackbar } from 'notistack';

const CustomerList = () => {
    const [customers, setCustomers] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentCustomer, setCurrentCustomer] = useState(null);
    const { enqueueSnackbar } = useSnackbar();

    const fetchCustomers = async () => {
        try {
            const response = await api.get('/customers');
            setCustomers(response.data.data);
        } catch (error) {
            console.error('Error fetching customers', error);
            enqueueSnackbar('Erreur de chargement des clients', { variant: 'error' });
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const handleCreate = () => {
        setCurrentCustomer(null);
        setOpenDialog(true);
    };

    const handleEdit = (customer) => {
        setCurrentCustomer(customer);
        setOpenDialog(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce client ?')) {
            try {
                await api.delete(`/customers/${id}`);
                enqueueSnackbar('Client supprimé', { variant: 'success' });
                fetchCustomers();
            } catch (error) {
                enqueueSnackbar('Erreur lors de la suppression', { variant: 'error' });
            }
        }
    };

    const handleSubmit = async (values) => {
        try {
            if (currentCustomer) {
                await api.put(`/customers/${currentCustomer.id}`, values);
                enqueueSnackbar('Client modifié avec succès', { variant: 'success' });
            } else {
                await api.post('/customers', values);
                enqueueSnackbar('Client créé avec succès', { variant: 'success' });
            }
            setOpenDialog(false);
            fetchCustomers();
        } catch (error) {
            enqueueSnackbar('Erreur lors de l\'enregistrement', { variant: 'error' });
            console.error(error);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Clients</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                    Nouveau Client
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Code</TableCell>
                            <TableCell>Nom</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Téléphone</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {customers.map((customer) => (
                            <TableRow key={customer.id}>
                                <TableCell>{customer.code}</TableCell>
                                <TableCell>{customer.name}</TableCell>
                                <TableCell>{customer.email}</TableCell>
                                <TableCell>{customer.phone}</TableCell>
                                <TableCell align="center">
                                    <IconButton color="primary" onClick={() => handleEdit(customer)}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" onClick={() => handleDelete(customer.id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <CustomerForm
                open={openDialog}
                handleClose={() => setOpenDialog(false)}
                initialValues={currentCustomer}
                onSubmit={handleSubmit}
            />
        </Box>
    );
};

export default CustomerList;
