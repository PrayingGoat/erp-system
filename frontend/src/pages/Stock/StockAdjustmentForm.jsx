import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Grid, TextField, MenuItem, IconButton, Alert
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    articleId: yup.string().required('Article requis'),
    warehouseId: yup.string().required('Entrepôt requis'),
    quantity: yup.number().min(0.01, 'Min 0.01').required('Quantité requise'),
    documentRef: yup.string(),
    batchNumber: yup.string().when('isLotManaged', {
        is: true,
        then: () => yup.string().required('Lot requis pour cet article')
    }),
    expiryDate: yup.date().optional()
});

const StockAdjustmentForm = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [articles, setArticles] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [selectedArticle, setSelectedArticle] = useState(null);

    useEffect(() => {
        api.get('/articles').then(res => setArticles(res.data.data)).catch(console.error);
        api.get('/stock/warehouses').then(res => setWarehouses(res.data.data)).catch(console.error);
    }, []);

    const handleArticleChange = (e) => {
        const id = e.target.value;
        formik.setFieldValue('articleId', id);
        const art = articles.find(a => a.id === id);
        setSelectedArticle(art);
        formik.setFieldValue('isLotManaged', !!art?.manageBatch);
    };

    const formik = useFormik({
        initialValues: {
            articleId: '',
            warehouseId: '',
            quantity: 1,
            documentRef: 'Ajout manuel de stock',
            batchNumber: '',
            expiryDate: '',
            isLotManaged: false // Internal flag for validation
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                await api.post('/stock/adjust', values);
                enqueueSnackbar('Stock ajouté avec succès', { variant: 'success' });
                navigate('/stock');
            } catch (error) {
                console.error(error);
                enqueueSnackbar(error.response?.data?.message || 'Erreur lors de l\'ajout', { variant: 'error' });
            }
        }
    });

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate('/stock')} sx={{ mr: 2 }}><BackIcon /></IconButton>
                <Typography variant="h4" fontWeight="bold">Ajout Manuel de Stock</Typography>
            </Box>

            <Paper sx={{ p: 4 }}>
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="articleId"
                                label="Sélectionner l'article"
                                value={formik.values.articleId}
                                onChange={handleArticleChange}
                                error={formik.touched.articleId && Boolean(formik.errors.articleId)}
                            >
                                {articles.map(a => (
                                    <MenuItem key={a.id} value={a.id}>{a.name} ({a.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                select
                                fullWidth
                                name="warehouseId"
                                label="Entrepôt de destination"
                                value={formik.values.warehouseId}
                                onChange={formik.handleChange}
                                error={formik.touched.warehouseId && Boolean(formik.errors.warehouseId)}
                            >
                                {warehouses.map(w => (
                                    <MenuItem key={w.id} value={w.id}>{w.name} ({w.code})</MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        {selectedArticle && (
                            <Grid item xs={12}>
                                <Alert severity="info">
                                    Contraintes de cet article :
                                    Stock Min (par ajout) : <strong>{selectedArticle.minStockLevel || 0}</strong> |
                                    Stock Max (par ajout) : <strong>{selectedArticle.maxStockLevel || 0}</strong>
                                </Alert>
                            </Grid>
                        )}

                        <Grid item xs={12} md={6}>
                            <TextField
                                type="number"
                                fullWidth
                                name="quantity"
                                label="Quantité à ajouter"
                                value={formik.values.quantity}
                                onChange={formik.handleChange}
                                error={formik.touched.quantity && Boolean(formik.errors.quantity)}
                                helperText="La quantité doit respecter les bornes min/max de l'article"
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="documentRef"
                                label="Référence / Commentaire"
                                value={formik.values.documentRef}
                                onChange={formik.handleChange}
                            />
                        </Grid>

                        {selectedArticle?.manageBatch && (
                            <>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        name="batchNumber"
                                        label="Numéro de Lot"
                                        placeholder="Ex: LOT-2024-001"
                                        value={formik.values.batchNumber}
                                        onChange={formik.handleChange}
                                        error={formik.touched.batchNumber && Boolean(formik.errors.batchNumber)}
                                        helperText={formik.touched.batchNumber && formik.errors.batchNumber}
                                    />
                                </Grid>
                                {selectedArticle.manageExpiration && (
                                    <Grid item xs={12} md={6}>
                                        <TextField
                                            fullWidth
                                            type="date"
                                            name="expiryDate"
                                            label="Date d'Expiration (DLC)"
                                            InputLabelProps={{ shrink: true }}
                                            value={formik.values.expiryDate}
                                            onChange={formik.handleChange}
                                        />
                                    </Grid>
                                )}
                            </>
                        )}

                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                            <Button type="submit" variant="contained" size="large" color="success" startIcon={<SaveIcon />}>
                                Valider l'ajout au stock
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
};

export default StockAdjustmentForm;
