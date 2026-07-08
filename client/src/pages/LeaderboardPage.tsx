import { useEffect, useState } from 'react';
import { dataApi } from '../lib/api';
import type { LeaderboardEntry, Competition } from '../lib/api';

function TeamBadge({ colorHex, name }: { colorHex: string; name: string }) {
  const isLight = ['#F9FAFB', '#EAB308', '#38BDF8'].includes(colorHex);
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: colorHex, color: isLight ? '#1e293b' : '#fff' }}
    >
      {name}
    </span>
  );
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    dataApi.leaderboard()
      .then((data) => {
        setLeaderboard(data.leaderboard);
        setCompetitions(data.competitions);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <p className="text-center text-blue-300 mt-12">Завантаження...</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Таблиця результатів</h2>
        <button
          onClick={load}
          className="text-sm px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
        >
          Оновити
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-blue-300">
              <th className="px-3 py-3 text-left">#</th>
              <th className="px-3 py-3 text-left">Команда</th>
              {competitions.map((c) => (
                <th key={c.id} className="px-2 py-3 text-center whitespace-nowrap">
                  {c.name}
                </th>
              ))}
              <th className="px-2 py-3 text-center text-green-300">Сумарні</th>
              <th className="px-2 py-3 text-center text-orange-300">Штрафи</th>
              <th className="px-3 py-3 text-center font-bold">РАЗОМ</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry, idx) => (
              <tr
                key={entry.team.id}
                className={`border-b border-white/5 ${idx === 0 ? 'bg-yellow-500/10' : idx === 1 ? 'bg-gray-400/10' : idx === 2 ? 'bg-amber-700/10' : ''}`}
              >
                <td className="px-3 py-2.5 font-bold text-blue-300">{idx + 1}</td>
                <td className="px-3 py-2.5">
                  <TeamBadge colorHex={entry.team.colorHex} name={entry.team.name} />
                </td>
                {competitions.map((c) => (
                  <td key={c.id} className="px-2 py-2.5 text-center">
                    {entry.scores[c.id] ?? '—'}
                  </td>
                ))}
                <td className="px-2 py-2.5 text-center text-green-400">
                  {entry.summaryTotal !== 0 ? entry.summaryTotal : '—'}
                </td>
                <td className="px-2 py-2.5 text-center text-red-400">
                  {entry.penaltyTotal !== 0 ? entry.penaltyTotal : '—'}
                </td>
                <td className="px-3 py-2.5 text-center font-bold text-lg">
                  {entry.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
