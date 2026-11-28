import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './Skeletons';

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin/reports' }} />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}