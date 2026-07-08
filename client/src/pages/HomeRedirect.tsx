import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'DIRECTOR') return <Navigate to="/leaderboard" replace />;
  return <Navigate to="/score" replace />;
}
