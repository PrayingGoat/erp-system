import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Grid, TextField, MenuItem, IconButton
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    articleId: yup.string().required('Article requis'),
    sourceWarehouseId: yup.string().required('Source requise'),
    destWarehouseId: yup.string().required('Destination requise')
        .notOneOf([yup.ref('sourceWarehouseId')], 'La destination doit être différente de la source'),
    quantity: yup.number().min(0.01, 'Min 0.01').required('Quantité requise'),
    documentRef: yup.string()
});

const StockTransferForm = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [articles, setArticles] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [availableStock, setAvailableStock] = useState(0);

    useEffect(() => {
        api.get('/articles').then(res => setArticles(res.data.data)).catch(console.error);
        api.get('/stock/warehouses').then(res => setWarehouses(res.data.data)).catch(console.error);
    }, []);

    // Check availability whenever article or source changes
    useEffect(() => {
        const { articleId, sourceWarehouseId } = formik.values;
        if (articleId && sourceWarehouseId) {
            api.get('/stock/levels', { params: { articleId, warehouseId: sourceWarehouseId } })
                .then(res => {
                    const data = res.data.data[0];
                    setAvailableStock(data ? data.quantityOnHand - data.quantityReserved : 0);
                });
        }
    }, [formik.values.articleId, formik.values.sourceWarehouseId]);

    const formik = useFormik({
        initialValues: {
            articleId: '',
            sourceWarehouseId: '',
            destWarehouseId: '',
            quantity: 1,
            documentRef: ''
        },
        validationSchema,
        onSubmit: async (values) => {
            if (values.quantity > availableStock) {
                enqueueSnackbar('Stock insuffisant en source', { variant: 'error' });
                return;
            }
            try {
                await api.post('/stock/transfers', values);
                enqueueSnackbar('Transfert réussi', { variant: 'success' });
                navigate('/stock');
            } catch (error) {
                enqueueSnackbar(error.response?.data?.message || 'Erreur lors du transfert', { variant: 'error' });
            }
        }
    });

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate('/stock')} sx={{ mr: 2 }}><BackIcon /></IconButton>
                <Typography variant="h4" fontWeight="bold">Nouveau Transfert de Stock</Typography>
            </Box>

            <Paper sx={{ p: 4 }}>
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="articleId"
                                label="Article à transférer"
                                value={formik.values.articleId}
                                onChange={formik.handleChange}
                                error={formik.touched.articleId && Boolean(formik.errors.articleId)}
                            >
                                {articles.map(a => (
                                    <MenuItem key={a.id} value={a.id}>{a.name} ({a.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                Stock disponible source: <strong>{availableStock.toLocaleString()}</strong>
                            </Typography>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="sourceWarehouseId"
                                label="Entrepôt Source"
                                value={formik.values.sourceWarehouseId}
                                onChange={formik.handleChange}
                                error={formik.touched.sourceWarehouseId && Boolean(formik.errors.sourceWarehouseId)}
                            >
                                {warehouses.map(w => (
                                    <MenuItem key={w.id} value={w.id}>{w.name} ({w.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="destWarehouseId"
                                label="Entrepôt Destination"
                                value={formik.values.destWarehouseId}
                                onChange={formik.handleChange}
                                error={formik.touched.destWarehouseId && Boolean(formik.errors.destWarehouseId)}
                            >
                                {warehouses.map(w => (
                                    <MenuItem key={w.id} value={w.id}>{w.name} ({w.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                type="number"
                                fullWidth
                                name="quantity"
                                label="Quantité à transférer"
                                value={formik.values.quantity}
                                onChange={formik.handleChange}
                                error={formik.touched.quantity && Boolean(formik.errors.quantity)}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="documentRef"
                                label="Référence / Motif"
                                value={formik.values.documentRef}
                                onChange={formik.handleChange}
                            />
                        </Grid>

                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                            <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}>
                                Exécuter le Transfert
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
};

export default StockTransferForm;
