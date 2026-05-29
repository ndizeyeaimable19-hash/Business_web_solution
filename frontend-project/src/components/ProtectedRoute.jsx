/**
 * ProtectedRoute — DAB Enterprise BWS
 *
 * Props:
 *   children          — the page to render
 *   roles (optional)  — array of allowed roles, e.g. ['admin', 'store_manager']
 *                       if omitted, any authenticated user is allowed
 *
 * Behaviour:
 *   • Not logged in          → redirect to /login
 *   • Logged in, wrong role  → redirect to /unauthorized
 *   • Logged in, right role  → render children
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from './Loader';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" text="Checking access…" />
      </div>
    );
  }

  // Not authenticated → go to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role check — if roles prop is provided, verify the user's role
  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
