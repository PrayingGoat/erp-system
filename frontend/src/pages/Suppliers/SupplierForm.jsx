import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Paper, Grid, TextField, IconButton } from '@mui/material';
import { ArrowBack as BackIcon, Save as SaveIcon } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import api from '../../api/axios';
import { useSnackbar } from 'notistack';

const validationSchema = yup.object({
    name: yup.string().required('Nom requis'),
    email: yup.string().email('Email invalide').required('Email requis'),
    phone: yup.string(),
    contactName: yup.string(),
    address: yup.string(),
    city: yup.string(),
    taxNumber: yup.string()
});

const SupplierForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const isEdit = Boolean(id);

    useEffect(() => {
        if (isEdit) {
            api.get(`/suppliers/${id}`).then(res => {
                formik.setValues(res.data.data);
            }).catch(console.error);
        }
    }, [id]);

    const formik = useFormik({
        initialValues: {
            name: '',
            email: '',
            phone: '',
            contactName: '',
            address: '',
            city: '',
            taxNumber: '',
            paymentTerms: '30_days',
            currency: 'MGA'
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                if (isEdit) {
                    await api.put(`/suppliers/${id}`, values);
                    enqueueSnackbar('Fournisseur mis à jour', { variant: 'success' });
                } else {
                    await api.post('/suppliers', values);
                    enqueueSnackbar('Fournisseur créé', { variant: 'success' });
                }
                navigate('/suppliers');
            } catch (error) {
                enqueueSnackbar('Erreur lors de l\'enregistrement', { variant: 'error' });
            }
        }
    });

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate('/suppliers')} sx={{ mr: 2 }}><BackIcon /></IconButton>
                <Typography variant="h4" fontWeight="bold">
                    {isEdit ? 'Modifier Fournisseur' : 'Nouveau Fournisseur'}
                </Typography>
            </Box>

            <Paper sx={{ p: 3 }}>
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="name"
                                label="Nom de l'entreprise"
                                value={formik.values.name}
                                onChange={formik.handleChange}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="contactName"
                                label="Nom du contact"
                                value={formik.values.contactName}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="email"
                                label="Email"
                                value={formik.values.email}
                                onChange={formik.handleChange}
                                error={formik.touched.email && Boolean(formik.errors.email)}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="phone"
                                label="Téléphone"
                                value={formik.values.phone}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                name="address"
                                label="Adresse"
                                multiline
                                rows={2}
                                value={formik.values.address}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="city"
                                label="Ville"
                                value={formik.values.city}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="taxNumber"
                                label="NIF / Stat"
                                value={formik.values.taxNumber}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}>
                                {isEdit ? 'Mettre à jour' : 'Créer le fournisseur'}
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
};

export default SupplierForm;
