import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Chip
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import api from '../../api/axios';
import ArticleForm from './ArticleForm';
import { useSnackbar } from 'notistack';

const ArticleList = () => {
    const [articles, setArticles] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentArticle, setCurrentArticle] = useState(null);
    const { enqueueSnackbar } = useSnackbar();

    const fetchArticles = async () => {
        try {
            const response = await api.get('/articles');
            setArticles(response.data.data);
        } catch (error) {
            console.error('Error fetching articles', error);
            enqueueSnackbar('Erreur de chargement des articles', { variant: 'error' });
        }
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    const handleCreate = () => {
        setCurrentArticle(null);
        setOpenDialog(true);
    };

    const handleEdit = (article) => {
        setCurrentArticle(article);
        setOpenDialog(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer cet article ?')) {
            try {
                await api.delete(`/articles/${id}`);
                enqueueSnackbar('Article supprimé', { variant: 'success' });
                fetchArticles();
            } catch (error) {
                enqueueSnackbar('Erreur lors de la suppression', { variant: 'error' });
            }
        }
    };

    const handleSubmit = async (values) => {
        try {
            if (currentArticle) {
                await api.put(`/articles/${currentArticle.id}`, values);
                enqueueSnackbar('Article modifié avec succès', { variant: 'success' });
            } else {
                await api.post('/articles', values);
                enqueueSnackbar('Article créé avec succès', { variant: 'success' });
            }
            setOpenDialog(false);
            fetchArticles();
        } catch (error) {
            enqueueSnackbar('Erreur lors de l\'enregistrement', { variant: 'error' });
            console.error(error);
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Articles</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                    Nouvel Article
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Code</TableCell>
                            <TableCell>Désignation</TableCell>
                            <TableCell align="right">Prix Vente</TableCell>
                            <TableCell align="right">Stock Min</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {articles.map((article) => (
                            <TableRow key={article.id}>
                                <TableCell>{article.code}</TableCell>
                                <TableCell>{article.name}</TableCell>
                                <TableCell align="right">{Number(article.basePrice).toFixed(2)} Ar</TableCell>
                                <TableCell align="right">{article.minStockLevel}</TableCell>
                                <TableCell align="center">
                                    <IconButton color="primary" onClick={() => handleEdit(article)}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" onClick={() => handleDelete(article.id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <ArticleForm
                open={openDialog}
                handleClose={() => setOpenDialog(false)}
                initialValues={currentArticle}
                onSubmit={handleSubmit}
            />
        </Box>
    );
};

export default ArticleList;
