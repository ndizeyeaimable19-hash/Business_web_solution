/**
 * App.jsx — DAB Enterprise BWS
 *
 * Route access matrix:
 * ┌──────────────────┬───────┬───────────────┬───────────────┐
 * │ Route            │ Admin │ Store Manager │ Sales Manager │
 * ├──────────────────┼───────┼───────────────┼───────────────┤
 * │ /dashboard       │  ✓    │      ✓        │      ✓        │
 * │ /products        │  ✓    │      ✓        │      ✗        │
 * │ /sales           │  ✓    │      ✗        │      ✓        │
 * │ /stock           │  ✓    │      ✓        │      ✗        │
 * │ /reports         │  ✓    │      ✓        │      ✓        │
 * │ /users           │  ✓    │      ✗        │      ✗        │
 * │ /profile         │  ✓    │      ✓        │      ✓        │
 * └──────────────────┴───────┴───────────────┴───────────────┘
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

// Layout
import MainLayout from './layouts/MainLayout';

// Public pages
import Login          from './pages/Login';
import Register       from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Unauthorized   from './pages/Unauthorized';
import NotFound       from './pages/NotFound';

// Protected pages
import Dashboard      from './pages/Dashboard';
import Products       from './pages/Products';
import Sales          from './pages/Sales';
import StockStatus    from './pages/StockStatus';
import Reports        from './pages/Reports';
import UserManagement from './pages/UserManagement';
import Profile        from './pages/Profile';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Loader         from './components/Loader';

/* ─── Role constants ─────────────────────────────────────────────────────────── */
const ADMIN         = 'admin';
const STORE_MANAGER = 'store_manager';
const SALES_MANAGER = 'sales_manager';
const ALL_ROLES     = [ADMIN, STORE_MANAGER, SALES_MANAGER];

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" text="Loading DAB Enterprise BWS…" />
      </div>
    );
  }

  return (
    <Routes>

      {/* ── Public routes ── */}
      <Route path="/login"           element={<Login />} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/unauthorized"    element={<Unauthorized />} />

      {/* ── Protected routes inside MainLayout ── */}
      <Route
        path="/"
        element={
          <ProtectedRoute roles={ALL_ROLES}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Default redirect based on role is handled by Login/Register */}
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* All roles */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute roles={ALL_ROLES}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin + Store Manager */}
        <Route
          path="products"
          element={
            <ProtectedRoute roles={[ADMIN, STORE_MANAGER]}>
              <Products />
            </ProtectedRoute>
          }
        />

        {/* Admin + Sales Manager */}
        <Route
          path="sales"
          element={
            <ProtectedRoute roles={[ADMIN, SALES_MANAGER]}>
              <Sales />
            </ProtectedRoute>
          }
        />

        {/* Admin + Store Manager */}
        <Route
          path="stock"
          element={
            <ProtectedRoute roles={[ADMIN, STORE_MANAGER]}>
              <StockStatus />
            </ProtectedRoute>
          }
        />

        {/* All roles */}
        <Route
          path="reports"
          element={
            <ProtectedRoute roles={ALL_ROLES}>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Admin only */}
        <Route
          path="users"
          element={
            <ProtectedRoute roles={[ADMIN]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        {/* All roles */}
        <Route
          path="profile"
          element={
            <ProtectedRoute roles={ALL_ROLES}>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* ── 404 ── */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
