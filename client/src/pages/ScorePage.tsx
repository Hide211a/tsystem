import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ScoreForm from '../components/ScoreForm';
import SummaryScoreForm from '../components/SummaryScoreForm';

export default function ScorePage() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'DIRECTOR') return <Navigate to="/director/scores" replace />;
  if (!user.competitionId) return <p className="text-blue-300">Завантаження...</p>;

  return (
    <ScoreForm
      competitionId={user.competitionId}
      title="Оцінювання конкурсу"
      subtitle={user.name}
    />
  );
}

export function DirectorScoresPage() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'DIRECTOR') return <Navigate to="/score" replace />;

  return <SummaryScoreForm />;
}
