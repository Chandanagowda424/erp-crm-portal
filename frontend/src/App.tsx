import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/guards/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

import CustomerList from './pages/customers/CustomerList';
import CustomerForm from './pages/customers/CustomerForm';
import CustomerDetail from './pages/customers/CustomerDetail';

import ProductList from './pages/products/ProductList';
import ProductForm from './pages/products/ProductForm';
import ProductDetail from './pages/products/ProductDetail';
import StockMovementLog from './pages/products/StockMovementLog';

import ChallanList from './pages/challans/ChallanList';
import ChallanForm from './pages/challans/ChallanForm';
import ChallanDetail from './pages/challans/ChallanDetail';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />

              {/* Customers */}
              <Route path="customers" element={
                <ProtectedRoute roles={['ADMIN', 'SALES']}><CustomerList /></ProtectedRoute>
              } />
              <Route path="customers/new" element={
                <ProtectedRoute roles={['ADMIN', 'SALES']}><CustomerForm /></ProtectedRoute>
              } />
              <Route path="customers/:id" element={
                <ProtectedRoute roles={['ADMIN', 'SALES']}><CustomerDetail /></ProtectedRoute>
              } />
              <Route path="customers/:id/edit" element={
                <ProtectedRoute roles={['ADMIN', 'SALES']}><CustomerForm /></ProtectedRoute>
              } />

              {/* Products */}
              <Route path="products" element={<ProductList />} />
              <Route path="products/new" element={
                <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}><ProductForm /></ProtectedRoute>
              } />
              <Route path="products/:id" element={<ProductDetail />} />
              <Route path="products/:id/edit" element={
                <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}><ProductForm /></ProtectedRoute>
              } />

              {/* Stock Movements */}
              <Route path="stock-movements" element={
                <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}><StockMovementLog /></ProtectedRoute>
              } />

              {/* Challans */}
              <Route path="challans" element={
                <ProtectedRoute roles={['ADMIN', 'SALES', 'ACCOUNTS']}><ChallanList /></ProtectedRoute>
              } />
              <Route path="challans/new" element={
                <ProtectedRoute roles={['ADMIN', 'SALES']}><ChallanForm /></ProtectedRoute>
              } />
              <Route path="challans/:id" element={
                <ProtectedRoute roles={['ADMIN', 'SALES', 'ACCOUNTS']}><ChallanDetail /></ProtectedRoute>
              } />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
