import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { SnackbarProvider } from 'notistack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; // React Query
import theme from './theme/theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PermissionProvider } from './hooks/usePermissions';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ArticleList from './pages/Articles/ArticleList';
import CustomerList from './pages/Customers/CustomerList';
import SupplierList from './pages/Suppliers/SupplierList';
import SupplierForm from './pages/Suppliers/SupplierForm';
import SalesOrderList from './pages/Sales/SalesOrderList';
import SalesOrderForm from './pages/Sales/SalesOrderForm';
import WarehouseList from './pages/Stock/WarehouseList';
import StockLevelList from './pages/Stock/StockLevelList';
import StockMovementList from './pages/Stock/StockMovementList';
import StockTransferForm from './pages/Stock/StockTransferForm';
import StockAdjustmentForm from './pages/Stock/StockAdjustmentForm';
import PickingList from './pages/Stock/PickingList';
import PurchaseList from './pages/Purchases/PurchaseList';
import PurchaseRequestForm from './pages/Purchases/PurchaseRequestForm';
import PurchaseOrderForm from './pages/Purchases/PurchaseOrderForm';
import ReceptionForm from './pages/Purchases/ReceptionForm';
import InvoiceList from './pages/Finance/InvoiceList';
import GeneralReporting from './pages/Reporting/GeneralReporting';
import UserManagement from './pages/Admin/UserManagement'; // Admin
import MainLayout from './components/Layout/MainLayout';
import NotificationListener from './components/Common/NotificationListener';

const queryClient = new QueryClient();

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <SnackbarProvider maxSnack={3}>
          <NotificationListener />
          <AuthProvider>
            <PermissionProvider>
              <Router>
                <Routes>
                  <Route path="/login" element={<Login />} />

                  <Route path="/" element={
                    <ProtectedRoute>
                      <MainLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<Dashboard />} />
                    <Route path="articles" element={<ArticleList />} />
                    <Route path="customers" element={<CustomerList />} />
                    <Route path="suppliers" element={<SupplierList />} />
                    <Route path="suppliers/new" element={<SupplierForm />} />
                    <Route path="suppliers/edit/:id" element={<SupplierForm />} />
                    <Route path="sales" element={<SalesOrderList />} />
                    <Route path="sales/new" element={<SalesOrderForm />} />
                    <Route path="stock" element={<StockLevelList />} />
                    <Route path="stock/movements" element={<StockMovementList />} />
                    <Route path="stock/transfers/new" element={<StockTransferForm />} />
                    <Route path="stock/adjust" element={<StockAdjustmentForm />} />
                    <Route path="stock/warehouses" element={<WarehouseList />} />
                    <Route path="purchases" element={<PurchaseList />} />
                    <Route path="purchases/requests/new" element={<PurchaseRequestForm />} />
                    <Route path="purchases/orders/new" element={<PurchaseOrderForm />} />
                    <Route path="purchases/receptions/new" element={<ReceptionForm />} />
                    <Route path="purchases/receptions/new" element={<ReceptionForm />} />
                    <Route path="stock/picking" element={<PickingList />} />
                    <Route path="inventories" element={<div>Module Inventaires (En construction)</div>} />

                    {/* Finance */}
                    <Route path="finance/invoices" element={<InvoiceList />} />

                    {/* Reporting */}
                    <Route path="reporting/general" element={<GeneralReporting />} />

                    {/* Administration */}
                    <Route path="admin/users" element={<UserManagement />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Router>
            </PermissionProvider>
          </AuthProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
