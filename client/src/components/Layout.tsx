import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  const location = useLocation();
  const active = location.pathname === to || location.pathname.startsWith(to + '/');
  return (
    <Link
      to={to}
      className={`text-sm transition ${active ? 'text-blue-300 font-medium' : 'hover:text-blue-300'}`}
    >
      {children}
    </Link>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/leaderboard" className="flex items-center gap-3 shrink-0">
            <span className="text-2xl">🏕️</span>
            <div>
              <h1 className="font-bold text-lg leading-tight">Варта Світла</h1>
              <p className="text-xs text-blue-300">Система оцінювання</p>
            </div>
          </Link>

          <nav className="flex items-center gap-3 flex-wrap justify-end">
            <NavLink to="/leaderboard">Таблиця</NavLink>
            <NavLink to="/schedule">Розпорядок</NavLink>
            <NavLink to="/rotations">Ротації</NavLink>

            {user?.role === 'MENTOR' && (
              <NavLink to="/score">Оцінювання</NavLink>
            )}

            {user?.role === 'DIRECTOR' && (
              <>
                <NavLink to="/director/scores">Поточні оцінки</NavLink>
                <NavLink to="/penalties">Штрафи</NavLink>
              </>
            )}

            <div className="flex items-center gap-3 ml-2 pl-3 border-l border-white/20">
              <span className="text-sm text-blue-200 hidden sm:inline">{user?.name}</span>
              <button
                onClick={logout}
                className="text-sm px-3 py-1 rounded bg-white/10 hover:bg-white/20 transition"
              >
                Вийти
              </button>
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
