import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import {
    Box, CssBaseline, AppBar, Toolbar, Typography, Drawer, List,
    ListItem, ListItemButton, ListItemIcon, ListItemText, IconButton, Avatar, Menu, MenuItem
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    ShoppingCart as PurchaseIcon,
    Inventory as StockIcon,
    Sell as SalesIcon,
    People as PeopleIcon,
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    Inventory2 as InventoryIcon,
    Store as WarehouseIcon,
    Security as SecurityIcon,
    LocalShipping as ShippingIcon,
    Receipt as ReceiptIcon,
    Assessment as AssessmentIcon
} from '@mui/icons-material';

const drawerWidth = 240;

const MainLayout = () => {
    const { user, logout } = useAuth();
    const { hasAction, hasModuleAccess, roleLabel, loading: permissionsLoading } = usePermissions();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Définition des menus avec leurs modules et actions requises
    const menuItems = [
        { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/', module: null },
        { text: 'Articles', icon: <InventoryIcon />, path: '/articles', module: 'stock' },
        { text: 'Clients', icon: <PeopleIcon />, path: '/customers', module: 'customers' },
        { text: 'Fournisseurs', icon: <PeopleIcon />, path: '/suppliers', module: 'suppliers' },
        { text: 'Achats', icon: <PurchaseIcon />, path: '/purchases', module: 'purchases' },
        { text: 'Ventes', icon: <SalesIcon />, path: '/sales', module: 'sales' },
        { text: 'État des Stocks', icon: <StockIcon />, path: '/stock', module: 'stock' },
        { text: 'Mouvements Stock', icon: <StockIcon />, path: '/stock/movements', module: 'stock' },
        { text: 'Picking / Expéditions', icon: <ShippingIcon />, path: '/stock/picking', module: 'stock', requiredAction: 'ship' },
        { text: 'Entrepôts', icon: <WarehouseIcon />, path: '/stock/warehouses', module: 'stock' },
        { text: 'Comptabilité', icon: <ReceiptIcon />, path: '/finance/invoices', module: 'finance' },
        { text: 'Utilisateurs', icon: <SecurityIcon />, path: '/admin/users', module: 'admin', requiredAction: 'view_users' },
        { text: 'Rapports', icon: <AssessmentIcon />, path: '/reporting/general', module: 'reporting' },
    ];

    // Filtrer les menus selon les permissions réelles
    const visibleMenuItems = menuItems.filter(item => {
        if (!item.module) return true;
        if (permissionsLoading) return !item.module;

        // Si une action spécifique est requise (ex: 'ship' pour le picking)
        if (item.requiredAction) {
            return hasAction(item.module, item.requiredAction);
        }

        // Sinon, on vérifie simplement le droit de lecture 'view'
        return hasAction(item.module, 'view');
    });

    const drawer = (
        <div>
            <Toolbar sx={{ justifyContent: 'center' }}>
                <Typography variant="h6" noWrap component="div" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                    ERP PRO
                </Typography>
            </Toolbar>
            <List>
                {visibleMenuItems.map((item) => (
                    <ListItem key={item.text} disablePadding>
                        <ListItemButton
                            selected={location.pathname === item.path || location.pathname.startsWith(item.path + '/')}
                            onClick={() => navigate(item.path)}
                        >
                            <ListItemIcon sx={{ color: location.pathname === item.path ? 'primary.main' : 'inherit' }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </div>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: 1
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { sm: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Box sx={{ flexGrow: 1 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ mr: 2, textAlign: 'right' }}>
                            <Typography variant="subtitle1">
                                {user?.firstName} {user?.lastName}
                            </Typography>
                            {roleLabel && (
                                <Typography variant="caption" color="text.secondary">
                                    {roleLabel}
                                </Typography>
                            )}
                        </Box>
                        <IconButton
                            size="large"
                            aria-label="account of current user"
                            aria-controls="menu-appbar"
                            aria-haspopup="true"
                            onClick={handleMenu}
                            color="inherit"
                        >
                            <Avatar sx={{ bgcolor: 'primary.main' }}>{user?.firstName?.charAt(0)}</Avatar>
                        </IconButton>
                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorEl}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                        >
                            <MenuItem onClick={handleClose}>Mon Profil</MenuItem>
                            <MenuItem onClick={handleLogout}>
                                <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                                Déconnexion
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
                aria-label="mailbox folders"
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true, // Better open performance on mobile.
                    }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box
                component="main"
                sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, minHeight: '100vh', bgcolor: 'background.default' }}
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
};

export default MainLayout;
