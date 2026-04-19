import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false, hostOnly = false }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { state: { from: location.pathname } });
    }
    if (!loading && user && adminOnly && user.role !== 'admin') {
      navigate('/');
    }
    if (!loading && user && hostOnly && !['host', 'admin'].includes(user.role)) {
      navigate('/');
    }
  }, [user, loading]);

  if (loading) return null;
  if (!user) return null;
  return children;
}