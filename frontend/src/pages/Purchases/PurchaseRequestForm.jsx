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
    date: yup.date().required('Date requise'),
    description: yup.string(),
    items: yup.array().of(
        yup.object().shape({
            articleId: yup.string().required('Article requis'),
            quantity: yup.number().min(1, 'Min 1').required('Requis'),
            estimatedPrice: yup.number().min(0, 'Positif')
        })
    ).min(1, 'Au moins une ligne requise')
});

const PurchaseRequestForm = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [articles, setArticles] = useState([]);

    useEffect(() => {
        api.get('/articles').then(res => setArticles(res.data.data)).catch(console.error);
    }, []);

    const formik = useFormik({
        initialValues: {
            date: new Date().toISOString().split('T')[0],
            description: '',
            items: [{ articleId: '', quantity: 1, estimatedPrice: 0 }]
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                const payload = {
                    ...values,
                    lines: values.items.map(item => ({
                        articleId: item.articleId,
                        quantity: parseFloat(item.quantity) || 0,
                        estimatedPrice: parseFloat(item.estimatedPrice) || 0
                    }))
                };
                delete payload.items;

                await api.post('/purchases/requests', payload);
                enqueueSnackbar('Demande d\'achat créée avec succès', { variant: 'success' });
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
            formik.setFieldValue(`items.${index}.estimatedPrice`, article.averageCost || article.standardCost || 0);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate('/purchases')} sx={{ mr: 2 }}><BackIcon /></IconButton>
                <Typography variant="h4" fontWeight="bold">Nouvelle Demande d'Achat (DA)</Typography>
            </Box>

            <form onSubmit={formik.handleSubmit}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <TextField
                                type="date"
                                fullWidth
                                name="date"
                                label="Date de demande"
                                InputLabelProps={{ shrink: true }}
                                value={formik.values.date}
                                onChange={formik.handleChange}
                                error={formik.touched.date && Boolean(formik.errors.date)}
                            />
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <TextField
                                fullWidth
                                name="description"
                                label="Motif / Description"
                                multiline
                                rows={1}
                                value={formik.values.description}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                    </Grid>
                </Paper>

                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>Articles demandés</Typography>
                    <FormikProvider value={formik}>
                        <FieldArray name="items" render={arrayHelpers => (
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell width="50%">Article</TableCell>
                                            <TableCell width="20%">Quantité</TableCell>
                                            <TableCell width="20%">Prix Estimé</TableCell>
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
                                                        name={`items.${index}.estimatedPrice`}
                                                        value={item.estimatedPrice}
                                                        onChange={formik.handleChange}
                                                    />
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
                                <Button startIcon={<AddIcon />} onClick={() => arrayHelpers.push({ articleId: '', quantity: 1, estimatedPrice: 0 })} sx={{ mt: 2 }}>
                                    Ajouter un article
                                </Button>
                            </TableContainer>
                        )} />
                    </FormikProvider>
                </Paper>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}>
                        Soumettre la demande
                    </Button>
                </Box>
            </form>
        </Box>
    );
};

export default PurchaseRequestForm;
