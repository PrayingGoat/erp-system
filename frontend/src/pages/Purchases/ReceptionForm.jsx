import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Grid, TextField, MenuItem, IconButton,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import api from '../../api/axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useFormik, FieldArray, FormikProvider } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    orderId: yup.string().required('BC Source requis'),
    warehouseId: yup.string().required('Entrepôt requis'),
    date: yup.date().required('Date requise'),
    lines: yup.array().of(
        yup.object().shape({
            articleId: yup.string().required(),
            quantityReceived: yup.number().min(0).required('Requis'),
            orderLineId: yup.string().required(),
            batchNumber: yup.string().optional(),
            expiryDate: yup.date().optional()
        })
    ).min(1, 'Au moins une ligne requise')
});

const ReceptionForm = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('orderId');
    const { enqueueSnackbar } = useSnackbar();

    const [order, setOrder] = useState(null);
    const [warehouses, setWarehouses] = useState([]);

    useEffect(() => {
        if (orderId) {
            api.get(`/purchases/orders/${orderId}`).then(res => {
                const data = res.data.data;
                setOrder(data);
                // Pre-fill formik with order lines
                formik.setFieldValue('orderId', orderId);
                formik.setFieldValue('warehouseId', data.warehouseId || '');
                formik.setFieldValue('lines', data.lines.map(line => ({
                    articleId: line.articleId,
                    articleName: line.Article?.name,
                    quantityOrdered: line.quantity,
                    quantityReceived: line.quantity,
                    orderLineId: line.id,
                    batchNumber: '', // Initialize empty
                    expiryDate: ''    // Initialize empty
                })));
            }).catch(console.error);
        }
        api.get('/stock/warehouses').then(res => setWarehouses(res.data.data)).catch(console.error);
    }, [orderId]);

    const formik = useFormik({
        initialValues: {
            orderId: orderId || '',
            warehouseId: '',
            date: new Date().toISOString().split('T')[0],
            lines: []
        },
        validationSchema,
        onSubmit: async (values) => {
            try {
                await api.post('/purchases/receptions', values);
                enqueueSnackbar('Réception effectuée avec succès - Stock mis à jour', { variant: 'success' });
                navigate('/purchases');
            } catch (error) {
                console.error(error);
                enqueueSnackbar(error.response?.data?.message || 'Erreur lors de la réception', { variant: 'error' });
            }
        }
    });

    if (!orderId) {
        return <Box sx={{ p: 3 }}><Typography>Veuillez sélectionner un Bon de Commande depuis la liste des achats pour créer une réception.</Typography></Box>;
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate('/purchases')} sx={{ mr: 2 }}><BackIcon /></IconButton>
                <Typography variant="h4" fontWeight="bold">Réception de Marchandises (BR)</Typography>
            </Box>

            <form onSubmit={formik.handleSubmit}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="BC Source"
                                value={order?.code || ''}
                                disabled
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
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
                                    <MenuItem key={w.id} value={w.id}>{w.name}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                type="date"
                                fullWidth
                                name="date"
                                label="Date de réception"
                                InputLabelProps={{ shrink: true }}
                                value={formik.values.date}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                    </Grid>
                </Paper>

                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>Articles à réceptionner</Typography>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Article</TableCell>
                                    <TableCell>Qté Commandée</TableCell>
                                    <TableCell>Qté Reçue</TableCell>
                                    <TableCell>Numéro de Lot</TableCell>
                                    <TableCell>Expiration (DLC)</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {formik.values.lines.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.articleName}</TableCell>
                                        <TableCell>{item.quantityOrdered}</TableCell>
                                        <TableCell>
                                            <TextField
                                                type="number"
                                                fullWidth
                                                size="small"
                                                name={`lines.${index}.quantityReceived`}
                                                value={item.quantityReceived}
                                                onChange={formik.handleChange}
                                                inputProps={{ max: item.quantityOrdered, min: 0 }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                name={`lines.${index}.batchNumber`}
                                                placeholder="Ex: LOT-123"
                                                value={item.batchNumber || ''}
                                                onChange={formik.handleChange}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                type="date"
                                                fullWidth
                                                size="small"
                                                name={`lines.${index}.expiryDate`}
                                                InputLabelProps={{ shrink: true }}
                                                value={item.expiryDate || ''}
                                                onChange={formik.handleChange}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}>
                        Valider la réception
                    </Button>
                </Box>
            </form>
        </Box>
    );
};

export default ReceptionForm;
