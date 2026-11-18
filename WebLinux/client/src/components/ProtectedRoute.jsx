import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
// UI convenience only. Real protection is the server checking the cookie on every API call.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="p-8 text-slate-500">Loading...</p>;
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname }} />;
}
