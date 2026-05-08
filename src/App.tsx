import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import ProtectedRoute from './components/protected-route';
import AuthForm from './features/auth/auth-form';
import MainLayout from './layouts/main-layout';
import Profile from './pages/profile';
import Onboarding from './pages/onboarding';
import { ArtisanDashboard } from './features/artisan/artisan-dashboard';
import { MarketPlace } from './features/marketplace/market-place';
import AddProductForm from './features/products/add-product-form';
// import ProductDetails from './features/marketplace/product-details';
import EditProductForm from './features/products/edit-product-form';
import MyProducts from './features/products/my-products';
import AdminDashboard from './features/admin/admin-dashboard';
import GlobalProductManager from './features/admin/global-product-manager';
import UserManagement from './features/admin/user-management';
import { useEffect } from 'react';
import { useUser } from './hooks/use-user';
import CheckoutSuccess from './pages/checkout-success';
import MyOrders from './features/marketplace/myorders';

function RootDispatcher() {
  const { data: user, isLoading } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user) {
      const role = user.app_metadata?.role || user.profile?.role;
      if (!role) {
        navigate('/onboarding', { replace: true });
      } else {
        const dest = role === 'admin' ? '/admin-dashboard'
          : role === 'artisan' ? '/artisan-dashboard'
            : '/marketplace';
        navigate(dest, { replace: true });
      }
    }
  }, [user, isLoading, navigate]);

  return <div className="h-screen flex items-center justify-center">Loading your dashboard...</div>;
}

export default function App() {
  return (
    <Routes>
      {/* 1. PUBLIC & ONBOARDING ROUTES (No Sidebar/Header) */}
      <Route path="/login" element={<AuthForm />} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />

      {/* 2. PROTECTED ROUTES (Inside MainLayout with Sidebar/Header) */}
      <Route element={<MainLayout />}>

        {/* Shared Routes */}
        <Route path="/profile" element={<Profile />} />

        {/*Admin Routes*/}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              < AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/all-product"
          element={
            <ProtectedRoute requiredRole="admin">
              < GlobalProductManager />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/user-management"
          element={
            <ProtectedRoute requiredRole="admin">
              < UserManagement />
            </ProtectedRoute>
          }
        />

        {/* Client Routes */}
        <Route
          path="/marketplace"
          element={
            <ProtectedRoute requiredRole="client">
              <MarketPlace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute requiredRole="client">
              <MyOrders />
            </ProtectedRoute>
          }
        />


        {/* <Route
          path="/product/:id"
          element={
            <ProtectedRoute requiredRole="client">
              <ProductDetails />
            </ProtectedRoute>
          }
        /> */}

        {/* Artisan Only Routes */}
        <Route
          path="/artisan-dashboard"
          element={
            <ProtectedRoute requiredRole="artisan">
              <ArtisanDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-products"
          element={
            <ProtectedRoute requiredRole="artisan">
              <MyProducts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-product-form"
          element={
            <ProtectedRoute requiredRole="artisan">
              <AddProductForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-product/:id"
          element={
            <ProtectedRoute requiredRole="artisan">
              <EditProductForm />
            </ProtectedRoute>
          }
        />

        <Route path="/checkout-success" element={<CheckoutSuccess />} />

      </Route>

      {/* Root & Catch-all Redirects */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <RootDispatcher />
          </ProtectedRoute>
        }
      />

      {/* Catch-all redirect for broken links */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
