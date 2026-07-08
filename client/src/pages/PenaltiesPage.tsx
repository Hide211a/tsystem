import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataApi } from '../lib/api';
import type { Team, Penalty } from '../lib/api';

export default function PenaltiesPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [teamId, setTeamId] = useState('');
  const [points, setPoints] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () => {
    Promise.all([dataApi.teams(), dataApi.penalties()])
      .then(([t, p]) => {
        setTeams(t);
        setPenalties(p);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'DIRECTOR') return <Navigate to="/" />;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const pts = Number(points);
    if (!teamId || isNaN(pts) || pts >= 0) return;

    setSaving(true);
    try {
      await dataApi.addPenalty(teamId, pts, reason || undefined);
      setPoints('');
      setReason('');
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Помилка');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Видалити цей штраф?')) return;
    await dataApi.deletePenalty(id);
    load();
  };

  if (loading) return <p className="text-center text-blue-300 mt-12">Завантаження...</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">Штрафи</h2>
      <p className="text-blue-300 mb-6">Директорський склад — штрафування команд</p>

      <form onSubmit={handleAdd} className="bg-white/5 border border-white/10 rounded-xl p-6 max-w-md mb-8 space-y-4">
        <div>
          <label className="block text-sm text-blue-200 mb-1">Команда</label>
          <select
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 focus:outline-none"
            required
          >
            <option value="" className="bg-slate-900">Оберіть команду</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900">{t.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-blue-200 mb-1">Бали (від'ємне число)</label>
          <input
            type="number"
            max={-1}
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 focus:outline-none"
            placeholder="-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-blue-200 mb-1">Причина (необов'язково)</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 focus:outline-none"
            placeholder="Опоздання, порушення..."
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 transition"
        >
          {saving ? 'Додавання...' : 'Додати штраф'}
        </button>
      </form>

      <h3 className="font-semibold mb-3">Історія штрафів</h3>
      {penalties.length === 0 ? (
        <p className="text-blue-300 text-sm">Штрафів поки немає</p>
      ) : (
        <div className="space-y-2">
          {penalties.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg px-4 py-3"
            >
              <div>
                <span className="font-medium">{p.team.name}</span>
                <span className="text-red-400 ml-3 font-bold">{p.points}</span>
                {p.reason && (
                  <span className="text-blue-300 text-sm ml-2">— {p.reason}</span>
                )}
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="text-sm text-red-400 hover:text-red-300"
              >
                Видалити
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
