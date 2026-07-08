import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import HomeRedirect from './pages/HomeRedirect';
import LeaderboardPage from './pages/LeaderboardPage';
import ScorePage, { DirectorScoresPage } from './pages/ScorePage';
import PenaltiesPage from './pages/PenaltiesPage';
import SchedulePage from './pages/SchedulePage';
import RotationsPage from './pages/RotationsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<HomeRedirect />} />
              <Route path="leaderboard" element={<LeaderboardPage />} />
              <Route path="score" element={<ScorePage />} />
              <Route path="director/scores" element={<DirectorScoresPage />} />
              <Route path="penalties" element={<PenaltiesPage />} />
              <Route path="schedule" element={<SchedulePage />} />
              <Route path="rotations" element={<RotationsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
