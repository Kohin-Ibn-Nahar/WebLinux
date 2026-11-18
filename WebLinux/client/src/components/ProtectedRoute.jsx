
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Protect routes for logged-in users and admins
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return <p className="p-8 text-slate-500">Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }

  return children;
}
