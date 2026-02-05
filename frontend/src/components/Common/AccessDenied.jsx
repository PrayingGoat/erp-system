import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { Security as SecurityIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const AccessDenied = ({ message }) => {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '60vh'
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    textAlign: 'center',
                    maxWidth: 500,
                    borderRadius: 2,
                    borderTop: '6px solid #d32f2f' // Rouge erreur
                }}
            >
                <SecurityIcon sx={{ fontSize: 60, color: 'error.main', mb: 2 }} />

                <Typography variant="h4" gutterBottom fontWeight="bold" color="error.main">
                    Accès Refusé
                </Typography>

                <Typography variant="body1" paragraph sx={{ mb: 3, color: 'text.secondary' }}>
                    {message || "Vous n'avez pas les droits nécessaires pour accéder à cette page ou effectuer cette action."}
                </Typography>

                <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, mb: 3, textAlign: 'left' }}>
                    <Typography variant="caption" display="block" color="text.secondary" gutterBottom>
                        Détails :
                    </Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                        Cette section n'est pas sous votre responsabilité. Veuillez contacter votre administrateur ou le service informatique si vous pensez qu'il s'agit d'une erreur.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate(-1)}
                >
                    Retour
                </Button>
            </Paper>
        </Box>
    );
};

export default AccessDenied;
