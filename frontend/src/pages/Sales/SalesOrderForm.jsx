import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Grid, TextField, MenuItem, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Save as SaveIcon } from '@mui/icons-material';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useFormik, FieldArray, FormikProvider } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    customerId: yup.string().required('Client requis'),
    warehouseId: yup.string().required('Entrepôt requis'),
    date: yup.date().required('Date requise'),
    items: yup.array().of(
        yup.object().shape({
            articleId: yup.string().required('Article requis'),
            quantity: yup.number().min(1, 'Min 1').required('Requis'),
            unitPrice: yup.number().min(0, 'Positif').required('Requis')
        })
    ).min(1, 'Au moins une ligne requise'),
    discountPercentage: yup.number().min(0, 'Min 0').max(100, 'Max 100').default(0)
});

const SalesOrderForm = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [customers, setCustomers] = useState([]);
    const [articles, setArticles] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    useEffect(() => {
        const fetchRefData = async () => {
            try {
                const [custRes, artRes, whRes] = await Promise.all([
                    api.get('/customers'),
                    api.get('/articles'),
                    api.get('/stock/warehouses')
                ]);
                setCustomers(custRes.data.data);
                setArticles(artRes.data.data);
                setWarehouses(whRes.data.data);
            } catch (error) {
                console.error('Error fetching ref data', error);
            }
        };
        fetchRefData();
    }, []);

    const formik = useFormik({
        initialValues: {
            customerId: '',
            warehouseId: '',
            date: new Date().toISOString().split('T')[0],
            discountPercentage: 0,
            items: [{ articleId: '', quantity: 1, unitPrice: 0 }]
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                // Map items to lines and ensure numbers are valid
                const payload = {
                    ...values,
                    lines: values.items.map(item => ({
                        articleId: item.articleId,
                        quantity: parseFloat(item.quantity),
                        unitPrice: parseFloat(item.unitPrice),
                        warehouseId: values.warehouseId // Optional: pass warehouse per line if needed, or global
                    }))
                };
                delete payload.items; // Remove original items array if not needed by backend

                console.log("Payload sent:", payload);
                await api.post('/sales/orders', payload);
                enqueueSnackbar('Commande créée avec succès', { variant: 'success' });
                navigate('/sales');
            } catch (error) {
                console.error(error);
                const message = error.response?.data?.message || 'Erreur lors de la création de la commande';
                enqueueSnackbar(message, { variant: 'error' });
            }
        }
    });

    const handleArticleChange = (index, articleId) => {
        const article = articles.find(a => a.id === articleId);
        formik.setFieldValue(`items.${index}.articleId`, articleId);
        if (article) {
            formik.setFieldValue(`items.${index}.unitPrice`, article.basePrice || 0);
        }
    };

    const handleNumberChange = (e, fieldName) => {
        // Replace comma with dot and parse
        let value = e.target.value.replace(',', '.');
        if (value === '' || isNaN(value)) {
            formik.setFieldValue(fieldName, value); // Allow empty/partial for typing
        } else {
            formik.setFieldValue(fieldName, parseFloat(value));
        }
    };

    const calculateTotal = () => {
        return formik.values.items.reduce((acc, item) => {
            const qty = parseFloat(item.quantity) || 0;
            const price = parseFloat(item.unitPrice) || 0;
            return acc + (qty * price);
        }, 0);
    };

    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>Nouvelle Commande</Typography>

            <form onSubmit={formik.handleSubmit}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="customerId"
                                label="Client"
                                value={formik.values.customerId}
                                onChange={formik.handleChange}
                                error={formik.touched.customerId && Boolean(formik.errors.customerId)}
                                helperText={formik.touched.customerId && formik.errors.customerId}
                            >
                                {customers.map(c => (
                                    <MenuItem key={c.id} value={c.id}>{c.name} ({c.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="warehouseId"
                                label="Entrepôt"
                                value={formik.values.warehouseId}
                                onChange={formik.handleChange}
                                error={formik.touched.warehouseId && Boolean(formik.errors.warehouseId)}
                                helperText={formik.touched.warehouseId && formik.errors.warehouseId}
                            >
                                {warehouses.map(w => (
                                    <MenuItem key={w.id} value={w.id}>{w.name} ({w.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                type="date"
                                fullWidth
                                name="date"
                                label="Date"
                                InputLabelProps={{ shrink: true }}
                                value={formik.values.date}
                                onChange={formik.handleChange}
                                error={formik.touched.date && Boolean(formik.errors.date)}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                type="number"
                                fullWidth
                                name="discountPercentage"
                                label="Remise (%)"
                                value={formik.values.discountPercentage}
                                onChange={formik.handleChange}
                                error={formik.touched.discountPercentage && Boolean(formik.errors.discountPercentage)}
                                helperText={formik.touched.discountPercentage && formik.errors.discountPercentage}
                                InputProps={{ inputProps: { min: 0, max: 100 } }}
                            />
                        </Grid>
                    </Grid>
                </Paper>

                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>Lignes de commande</Typography>
                    <FormikProvider value={formik}>
                        <FieldArray name="items" render={arrayHelpers => (
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell width="40%">Article</TableCell>
                                            <TableCell width="15%">Quantité</TableCell>
                                            <TableCell width="15%">Prix Unitaire</TableCell>
                                            <TableCell width="15%" align="right">Total Ligne</TableCell>
                                            <TableCell width="10%" align="center">Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {formik.values.items.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        size="small"
                                                        value={item.articleId}
                                                        onChange={(e) => handleArticleChange(index, e.target.value)}
                                                        error={formik.touched.items?.[index]?.articleId && Boolean(formik.errors.items?.[index]?.articleId)}
                                                    >
                                                        {articles.map(a => (
                                                            <MenuItem key={a.id} value={a.id}>{a.name} ({a.code})</MenuItem>
                                                        ))}
                                                    </TextField>
                                                </TableCell>
                                                <TableCell>
                                                    <TextField
                                                        type="number"
                                                        fullWidth
                                                        size="small"
                                                        name={`items.${index}.quantity`}
                                                        value={item.quantity}
                                                        onChange={formik.handleChange}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <TextField
                                                        type="text" // Use text to allow comma entry then sanitize
                                                        fullWidth
                                                        size="small"
                                                        name={`items.${index}.unitPrice`}
                                                        value={item.unitPrice}
                                                        onChange={(e) => handleNumberChange(e, `items.${index}.unitPrice`)}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    {(item.quantity * item.unitPrice).toFixed(2)} Ar
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton color="error" onClick={() => arrayHelpers.remove(index)}>
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                <Button startIcon={<AddIcon />} onClick={() => arrayHelpers.push({ articleId: '', quantity: 1, unitPrice: 0 })} sx={{ mt: 2 }}>
                                    Ajouter une ligne
                                </Button>
                            </TableContainer>
                        )} />
                    </FormikProvider>
                </Paper>

                <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', mb: 3 }}>
                    <Typography variant="body1" sx={{ mr: 4, mb: 1 }}>
                        Sous-total: {calculateTotal().toFixed(2)} Ar
                    </Typography>
                    {formik.values.discountPercentage > 0 && (
                        <Typography variant="body1" color="error" sx={{ mr: 4, mb: 1 }}>
                            Remise ({formik.values.discountPercentage}%): -{((calculateTotal() * formik.values.discountPercentage) / 100).toFixed(2)} Ar
                        </Typography>
                    )}
                    <Typography variant="h5" fontWeight="bold" sx={{ mr: 4, mb: 2 }}>
                        Total Net: {(calculateTotal() * (1 - (formik.values.discountPercentage || 0) / 100)).toFixed(2)} Ar
                    </Typography>
                    <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}>
                        Enregistrer la Commande
                    </Button>
                </Paper>
            </form>
        </Box>
    );
};

export default SalesOrderForm;
