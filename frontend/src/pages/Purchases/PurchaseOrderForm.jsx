import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Grid, TextField, MenuItem, IconButton,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useFormik, FieldArray, FormikProvider } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    supplierId: yup.string().required('Fournisseur requis'),
    warehouseId: yup.string().required('Entrepôt requis'),
    date: yup.date().required('Date requise'),
    items: yup.array().of(
        yup.object().shape({
            articleId: yup.string().required('Article requis'),
            quantity: yup.number().min(1, 'Min 1').required('Requis'),
            unitPrice: yup.number().min(0, 'Positif').required('Requis')
        })
    ).min(1, 'Au moins une ligne requise')
});

const PurchaseOrderForm = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [suppliers, setSuppliers] = useState([]);
    const [articles, setArticles] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    useEffect(() => {
        const fetchRefData = async () => {
            try {
                const [supRes, artRes, whRes] = await Promise.all([
                    api.get('/suppliers'),
                    api.get('/articles'),
                    api.get('/stock/warehouses')
                ]);
                setSuppliers(supRes.data.data);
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
            supplierId: '',
            warehouseId: '',
            date: new Date().toISOString().split('T')[0],
            items: [{ articleId: '', quantity: 1, unitPrice: 0 }]
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                const payload = {
                    ...values,
                    lines: values.items.map(item => ({
                        articleId: item.articleId,
                        quantity: parseFloat(item.quantity) || 0,
                        unitPrice: parseFloat(item.unitPrice) || 0
                    }))
                };
                delete payload.items;

                await api.post('/purchases/orders', payload);
                enqueueSnackbar('Bon de commande créé avec succès', { variant: 'success' });
                navigate('/purchases');
            } catch (error) {
                console.error(error);
                enqueueSnackbar(error.response?.data?.message || 'Erreur lors de la création', { variant: 'error' });
            }
        }
    });

    const handleArticleChange = (index, articleId) => {
        const article = articles.find(a => a.id === articleId);
        formik.setFieldValue(`items.${index}.articleId`, articleId);
        if (article) {
            formik.setFieldValue(`items.${index}.unitPrice`, article.purchasePrice || article.averageCost || 0);
        }
    };

    const calculateTotal = () => {
        return formik.values.items.reduce((acc, item) => {
            return acc + (item.quantity * item.unitPrice);
        }, 0);
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate('/purchases')} sx={{ mr: 2 }}><BackIcon /></IconButton>
                <Typography variant="h4" fontWeight="bold">Nouveau Bon de Commande (BC)</Typography>
            </Box>

            <form onSubmit={formik.handleSubmit}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <TextField
                                select
                                fullWidth
                                name="supplierId"
                                label="Fournisseur"
                                value={formik.values.supplierId}
                                onChange={formik.handleChange}
                                error={formik.touched.supplierId && Boolean(formik.errors.supplierId)}
                            >
                                {suppliers.map(s => (
                                    <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                select
                                fullWidth
                                name="warehouseId"
                                label="Entrepôt de réception"
                                value={formik.values.warehouseId}
                                onChange={formik.handleChange}
                                error={formik.touched.warehouseId && Boolean(formik.errors.warehouseId)}
                            >
                                {warehouses.map(w => (
                                    <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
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
                                            <TableCell width="15%">Prix d'Achat</TableCell>
                                            <TableCell width="20%" align="right">Total Ligne</TableCell>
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
                                                        type="number"
                                                        fullWidth
                                                        size="small"
                                                        name={`items.${index}.unitPrice`}
                                                        value={item.unitPrice}
                                                        onChange={formik.handleChange}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    {(item.quantity * item.unitPrice).toLocaleString()} Ar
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

                <Paper sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <Typography variant="h5" sx={{ mr: 4 }}>
                        Total: {calculateTotal().toLocaleString()} Ar
                    </Typography>
                    <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}>
                        Enregistrer le BC
                    </Button>
                </Paper>
            </form>
        </Box>
    );
};

export default PurchaseOrderForm;
