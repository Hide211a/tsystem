import { useEffect, useState } from 'react';
import { dataApi } from '../lib/api';
import type { Team } from '../lib/api';
import DaySelector from './DaySelector';
import { COMPETITION_SCORE_MIN, COMPETITION_SCORE_MAX } from '../lib/constants';

interface ScoreFormProps {
  competitionId: string;
  title: string;
  subtitle?: string;
}

export default function ScoreForm({ competitionId, title, subtitle }: ScoreFormProps) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [day, setDay] = useState(2);
  const [evaluatorName, setEvaluatorName] = useState('');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    dataApi.teams().then(setTeams);
  }, []);

  useEffect(() => {
    if (!competitionId) return;
    setLoading(true);
    dataApi.scores(competitionId, day).then((data) => {
      const existing: Record<string, number> = {};
      let name = '';
      for (const s of data) {
        existing[s.teamId] = s.points;
        if (s.evaluatorName) name = s.evaluatorName;
      }
      setScores(existing);
      if (name) setEvaluatorName(name);
    }).finally(() => setLoading(false));
  }, [competitionId, day]);

  const handleSave = async () => {
    if (!evaluatorName.trim()) {
      setMessage('Вкажіть прізвище та імʼя того, хто ставить оцінку');
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      const payload = teams
        .filter((t) => scores[t.id] !== undefined && scores[t.id] !== null)
        .map((t) => ({ teamId: t.id, points: scores[t.id] }));

      if (!payload.length) {
        setMessage('Введіть оцінки хоча б для однієї команди');
        setSaving(false);
        return;
      }

      await dataApi.saveScores(competitionId, day, evaluatorName.trim(), payload);
      setMessage('✅ Оцінки збережено!');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Помилка збереження');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-1">{title}</h2>
      {subtitle && <p className="text-blue-300 mb-6">{subtitle}</p>}

      <div className="grid gap-6 mb-6 max-w-lg">
        <DaySelector value={day} onChange={setDay} />

        <div>
          <label className="block text-sm text-blue-200 mb-2">
            Прізвище та імʼя оцінювача
          </label>
          <input
            type="text"
            value={evaluatorName}
            onChange={(e) => setEvaluatorName(e.target.value)}
            placeholder="Наприклад: Іваненко Петро"
            className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 focus:border-blue-400 focus:outline-none"
          />
        </div>

        <p className="text-sm text-blue-300">
          Шкала оцінювання: <strong>{COMPETITION_SCORE_MIN}–{COMPETITION_SCORE_MAX}</strong> балів
        </p>
      </div>

      {loading ? (
        <p className="text-blue-300">Завантаження оцінок...</p>
      ) : (
        <div className="space-y-3 max-w-lg">
          {teams.map((team) => (
            <div
              key={team.id}
              className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-4 h-4 rounded-full shrink-0"
                  style={{ backgroundColor: team.colorHex }}
                />
                <span className="font-medium">{team.name}</span>
              </div>
              <input
                type="number"
                min={COMPETITION_SCORE_MIN}
                max={COMPETITION_SCORE_MAX}
                value={scores[team.id] ?? ''}
                onChange={(e) =>
                  setScores({ ...scores, [team.id]: Number(e.target.value) })
                }
                className="w-20 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-center focus:border-blue-400 focus:outline-none"
                placeholder={`${COMPETITION_SCORE_MIN}-${COMPETITION_SCORE_MAX}`}
              />
            </div>
          ))}
        </div>
      )}

      {message && (
        <p className={`mt-4 text-sm ${message.startsWith('✅') ? 'text-green-400' : 'text-red-400'}`}>
          {message}
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={saving || loading}
        className="mt-6 w-full max-w-lg py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-medium transition"
      >
        {saving ? 'Збереження...' : 'Зберегти оцінки'}
      </button>
    </div>
  );
}
