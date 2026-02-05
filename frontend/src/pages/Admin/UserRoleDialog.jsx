import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, FormControl, InputLabel, Select, MenuItem,
    Grid, FormHelperText, Alert
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';

const UserRoleDialog = ({ open, onClose, user }) => {
    const [formData, setFormData] = useState({
        roleCode: '',
        siteId: '',
        departmentId: ''
    });
    const [error, setError] = useState('');
    const queryClient = useQueryClient();

    // Charger les données de référence
    const { data: rolesData } = useQuery({ queryKey: ['roles'], queryFn: () => api.get('/security/roles').then(res => res.data) });
    const { data: sitesData } = useQuery({ queryKey: ['sites'], queryFn: () => api.get('/security/sites').then(res => res.data) });
    const { data: deptsData } = useQuery({ queryKey: ['departments'], queryFn: () => api.get('/security/departments').then(res => res.data) });

    const roles = rolesData?.data || [];
    const sites = sitesData?.data || [];
    const departments = deptsData?.data || [];

    useEffect(() => {
        if (user) {
            setFormData({
                roleCode: user.roleCode || '',
                siteId: user.siteId || '',
                departmentId: user.departmentId || ''
            });
            setError('');
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const updateMutation = useMutation({
        mutationFn: async (data) => {
            return api.put(`/security/users/${user.id}/role`, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            onClose();
        },
        onError: (err) => {
            setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
        }
    });

    const handleSubmit = () => {
        // Validation simple
        if (!formData.roleCode) {
            setError('Le rôle est obligatoire');
            return;
        }

        // Nettoyage des chaînes vides
        const dataToSend = {
            roleCode: formData.roleCode,
            siteId: formData.siteId || null,
            departmentId: formData.departmentId || null
        };

        updateMutation.mutate(dataToSend);
    };

    const selectedRole = roles.find(r => r.code === formData.roleCode);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Modifier les droits de {user?.firstName}</DialogTitle>
            <DialogContent>
                {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}

                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12}>
                        <FormControl fullWidth>
                            <InputLabel>Rôle</InputLabel>
                            <Select
                                name="roleCode"
                                value={formData.roleCode}
                                label="Rôle"
                                onChange={handleChange}
                            >
                                <MenuItem value=""><em>Aucun</em></MenuItem>
                                {roles.map(role => (
                                    <MenuItem key={role.code} value={role.code}>
                                        {role.name}
                                    </MenuItem>
                                ))}
                            </Select>
                            {selectedRole && (
                                <FormHelperText>{selectedRole.description}</FormHelperText>
                            )}
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Site (Dépôt)</InputLabel>
                            <Select
                                name="siteId"
                                value={formData.siteId}
                                label="Site (Dépôt)"
                                onChange={handleChange}
                            >
                                <MenuItem value=""><em>Aucun</em></MenuItem>
                                {sites.map(site => (
                                    <MenuItem key={site.id} value={site.id}>
                                        {site.name} ({site.code})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Département</InputLabel>
                            <Select
                                name="departmentId"
                                value={formData.departmentId}
                                label="Département"
                                onChange={handleChange}
                            >
                                <MenuItem value=""><em>Aucun</em></MenuItem>
                                {departments.map(dept => (
                                    <MenuItem key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="inherit">Annuler</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    color="primary"
                    disabled={updateMutation.isLoading}
                >
                    {updateMutation.isLoading ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default UserRoleDialog;
