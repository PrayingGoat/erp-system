import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, MenuItem } from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    code: yup.string().required('Code requis'),
    name: yup.string().required('Nom requis'),
    type: yup.string().required('Type requis'),
    address: yup.string()
});

const WarehouseForm = ({ open, handleClose, initialValues, onSubmit }) => {
    const formik = useFormik({
        initialValues: initialValues || {
            code: '',
            name: '',
            type: 'standard',
            address: '',
            isActive: true
        },
        enableReinitialize: true,
        validationSchema: validationSchema,
        onSubmit: (values) => {
            onSubmit(values);
        },
    });

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>{initialValues?.id ? 'Modifier Entrepôt' : 'Nouvel Entrepôt'}</DialogTitle>
            <form onSubmit={formik.handleSubmit}>
                <DialogContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                id="code"
                                name="code"
                                label="Code"
                                value={formik.values.code}
                                onChange={formik.handleChange}
                                error={formik.touched.code && Boolean(formik.errors.code)}
                                helperText={formik.touched.code && formik.errors.code}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                label="Nom"
                                value={formik.values.name}
                                onChange={formik.handleChange}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                select
                                fullWidth
                                id="type"
                                name="type"
                                label="Type"
                                value={formik.values.type}
                                onChange={formik.handleChange}
                            >
                                <MenuItem value="standard">Standard</MenuItem>
                                <MenuItem value="central">Central</MenuItem>
                                <MenuItem value="retail">Point de Vente</MenuItem>
                                <MenuItem value="transit">Transit</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                id="address"
                                name="address"
                                label="Adresse"
                                multiline
                                rows={2}
                                value={formik.values.address}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Annuler</Button>
                    <Button type="submit" variant="contained" color="primary">Enregistrer</Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default WarehouseForm;
