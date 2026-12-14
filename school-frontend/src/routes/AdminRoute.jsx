import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AdminRoute = () => {
  const { isAuthenticated, isAdmin, loading, checked, ensureSession } = useAuth();
  const location = useLocation();

  useEffect(() => {
    ensureSession?.();
  }, [ensureSession]);

  if (loading || !checked) {
    return <LoadingSpinner fullScreen label="Verifying admin session..." />;
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
