import React, { useState } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, IconButton, Tooltip,
    TextField, InputAdornment, Skeleton
} from '@mui/material';
import {
    Edit as EditIcon,
    Search as SearchIcon,
    Block as BlockIcon,
    CheckCircle as ActiveIcon,
    Security as SecurityIcon
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import UserRoleDialog from './UserRoleDialog';

const UserManagement = () => {
    const [search, setSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const queryClient = useQueryClient();

    // Récupérer les utilisateurs
    const { data: usersData, isLoading } = useQuery({
        queryKey: ['users', search],
        queryFn: () => api.get(`/security/users?search=${search}`).then(res => res.data)
    });

    const users = usersData?.data || [];

    // Mutation pour désactiver/activer un utilisateur
    const toggleStatusMutation = useMutation({
        mutationFn: async ({ id, isActive }) => {
            return api.put(`/security/users/${id}/role`, { isActive });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
        }
    });

    const handleEditClick = (user) => {
        setSelectedUser(user);
        setDialogOpen(true);
    };

    const handleToggleStatus = (user) => {
        if (window.confirm(`Voulez-vous vraiment ${user.isActive ? 'désactiver' : 'activer'} cet utilisateur ?`)) {
            toggleStatusMutation.mutate({ id: user.id, isActive: !user.isActive });
        }
    };

    const handleDialogClose = () => {
        setDialogOpen(false);
        setSelectedUser(null);
    };

    const getRoleColor = (roleCode) => {
        if (!roleCode) return 'default';
        if (roleCode.includes('DIRECTEUR') || roleCode === 'DAF') return 'primary';
        if (roleCode.includes('ADMIN')) return 'error';
        if (roleCode.includes('APPROBATEUR')) return 'secondary';
        if (roleCode.includes('ACHETEUR') || roleCode.includes('VENDEUR')) return 'success';
        return 'info';
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
                <Typography variant="h4" fontWeight="bold">
                    <SecurityIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Administration des Utilisateurs
                </Typography>
                <TextField
                    placeholder="Rechercher..."
                    size="small"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ width: 300 }}
                />
            </Box>

            <Paper sx={{ width: '100%', mb: 2, p: 2 }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Utilisateur</TableCell>
                                <TableCell>Rôle</TableCell>
                                <TableCell>Site</TableCell>
                                <TableCell>Département</TableCell>
                                <TableCell>Statut</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading ? (
                                [...Array(5)].map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                    </TableRow>
                                ))
                            ) : users.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">Aucun utilisateur trouvé</TableCell>
                                </TableRow>
                            ) : (
                                users.map((user) => (
                                    <TableRow key={user.id} hover>
                                        <TableCell>
                                            <Box>
                                                <Typography variant="body2" fontWeight="bold">
                                                    {user.firstName} {user.lastName}
                                                </Typography>
                                                <Typography variant="caption" color="textSecondary">
                                                    {user.email}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={user.roleName || user.roleCode || 'Aucun'}
                                                size="small"
                                                color={getRoleColor(user.roleCode)}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {user.site ? user.site.name : '-'}
                                        </TableCell>
                                        <TableCell>
                                            {user.department ? user.department.name : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                icon={user.isActive ? <ActiveIcon /> : <BlockIcon />}
                                                label={user.isActive ? 'Actif' : 'Inactif'}
                                                size="small"
                                                color={user.isActive ? 'success' : 'default'}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Modifier Rôle">
                                                <IconButton size="small" onClick={() => handleEditClick(user)}>
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title={user.isActive ? 'Désactiver' : 'Activer'}>
                                                <IconButton
                                                    size="small"
                                                    color={user.isActive ? 'error' : 'success'}
                                                    onClick={() => handleToggleStatus(user)}
                                                >
                                                    {user.isActive ? <BlockIcon /> : <ActiveIcon />}
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {selectedUser && (
                <UserRoleDialog
                    open={dialogOpen}
                    onClose={handleDialogClose}
                    user={selectedUser}
                />
            )}
        </Box>
    );
};

export default UserManagement;
