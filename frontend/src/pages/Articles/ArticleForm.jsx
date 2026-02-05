import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid,
    FormControlLabel, Switch, FormGroup
} from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    code: yup.string().required('Code requis'),
    name: yup.string().required('Nom requis'),
    salePrice: yup.number().min(0, 'Le prix doit être positif').required('Prix requis'),
    minStockLevel: yup.number().min(0),
    maxStockLevel: yup.number().min(0),
});

const ArticleForm = ({ open, handleClose, initialValues, onSubmit }) => {
    const formik = useFormik({
        initialValues: {
            code: initialValues?.code || '',
            name: initialValues?.name || '',
            description: initialValues?.description || '',
            salePrice: initialValues?.basePrice || initialValues?.salePrice || 0,
            purchasePrice: initialValues?.standardCost || initialValues?.purchasePrice || 0,
            minStockLevel: initialValues?.minStockLevel || 0,
            maxStockLevel: initialValues?.maxStockLevel || 0,
            reorderPoint: initialValues?.reorderPoint || 0,
            manageBatch: initialValues?.manageBatch || false,
            manageExpiration: initialValues?.manageExpiration || false,
        },
        enableReinitialize: true,
        validationSchema: validationSchema,
        onSubmit: (values) => {
            onSubmit(values);
        },
    });

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>{initialValues?.id ? 'Modifier Article' : 'Nouvel Article'}</DialogTitle>
            <form onSubmit={formik.handleSubmit}>
                <DialogContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                id="code"
                                name="code"
                                label="Code Article"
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
                                label="Désignation"
                                value={formik.values.name}
                                onChange={formik.handleChange}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                id="description"
                                name="description"
                                label="Description"
                                multiline
                                rows={2}
                                value={formik.values.description}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                id="salePrice"
                                name="salePrice"
                                label="Prix de Vente"
                                type="number"
                                value={formik.values.salePrice}
                                onChange={formik.handleChange}
                                error={formik.touched.salePrice && Boolean(formik.errors.salePrice)}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                id="purchasePrice"
                                name="purchasePrice"
                                label="Prix d'Achat (Ref)"
                                type="number"
                                value={formik.values.purchasePrice}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                id="minStockLevel"
                                name="minStockLevel"
                                label="Stock Min"
                                type="number"
                                value={formik.values.minStockLevel}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                id="maxStockLevel"
                                name="maxStockLevel"
                                label="Stock Max"
                                type="number"
                                value={formik.values.maxStockLevel}
                                onChange={formik.handleChange}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormGroup row>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={formik.values.manageBatch}
                                            onChange={formik.handleChange}
                                            name="manageBatch"
                                            color="primary"
                                        />
                                    }
                                    label="Gérer par Lot"
                                />
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={formik.values.manageExpiration}
                                            onChange={formik.handleChange}
                                            name="manageExpiration"
                                            color="primary"
                                        />
                                    }
                                    label="Gérer Expiration"
                                />
                            </FormGroup>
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

export default ArticleForm;
