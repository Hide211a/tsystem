import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(user.role === 'DIRECTOR' ? '/leaderboard' : '/score', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedIn = await login(username.trim(), password);
      navigate(loggedIn.role === 'DIRECTOR' ? '/leaderboard' : '/score', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка входу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl">🏕️</span>
          <h1 className="text-3xl font-bold mt-3">Варта Світла</h1>
          <p className="text-blue-300 mt-1">Система оцінювання табору</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur">
          <h2 className="text-xl font-bold mb-6 text-center">Вхід</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1 text-blue-200">Логін</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 focus:border-blue-400 focus:outline-none"
                placeholder="director або veseli..."
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm mb-1 text-blue-200">Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 focus:border-blue-400 focus:outline-none"
                required
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-medium transition"
            >
              {loading ? 'Вхід...' : 'Увійти'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-xs text-blue-300/80 space-y-1">
            <p className="font-medium text-blue-200">Тестові акаунти:</p>
            <p>Директор: <span className="text-white">director</span> / <span className="text-white">director2025</span></p>
            <p>Наставник: <span className="text-white">veseli</span> / <span className="text-white">mentor2025</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
