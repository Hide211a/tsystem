import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataApi } from '../lib/api';
import type { Competition, DayRotation, Team } from '../lib/api';
import DaySelector from '../components/DaySelector';
import { dayLabel, rotationLabel, ROTATION_SLOTS } from '../lib/constants';

interface RotationEdit {
  slot: number;
  competitionId: string;
  teamIds: string[];
}

function emptyRotations(competitions: Competition[]): RotationEdit[] {
  const defaultComp = competitions[0]?.id || '';
  return Array.from({ length: ROTATION_SLOTS }, (_, i) => ({
    slot: i + 1,
    competitionId: defaultComp,
    teamIds: [],
  }));
}

function TeamPicker({
  teams,
  selected,
  onChange,
}: {
  teams: Team[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((t) => t !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {teams.map((team) => {
        const active = selected.includes(team.id);
        const isLight = ['#F9FAFB', '#EAB308', '#38BDF8'].includes(team.colorHex);
        return (
          <button
            key={team.id}
            type="button"
            onClick={() => toggle(team.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition border ${
              active
                ? 'border-blue-400 ring-1 ring-blue-400'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
            style={{
              backgroundColor: team.colorHex,
              color: isLight ? '#1e293b' : '#fff',
            }}
          >
            {team.name}
          </button>
        );
      })}
    </div>
  );
}

export default function RotationsPage() {
  const { user } = useAuth();
  const [day, setDay] = useState(2);
  const [teams, setTeams] = useState<Team[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [rotations, setRotations] = useState<DayRotation[]>([]);
  const [editItems, setEditItems] = useState<RotationEdit[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editMode, setEditMode] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([dataApi.teams(), dataApi.competitions(), dataApi.rotations(day)])
      .then(([teamsData, comps, rots]) => {
        setTeams(teamsData);
        setCompetitions(comps);

        if (rots.length === ROTATION_SLOTS) {
          setEditItems(
            rots.map((r) => ({
              slot: r.slot,
              competitionId: r.competitionId,
              teamIds: r.teams.map((t) => t.team.id),
            }))
          );
        } else {
          setEditItems(emptyRotations(comps));
        }

        setRotations(rots);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [day]);

  if (!user) return <Navigate to="/login" replace />;

  const isDirector = user.role === 'DIRECTOR';

  const handleSave = async () => {
    const invalid = editItems.find((i) => !i.competitionId);
    if (invalid) {
      setMessage(`Оберіть конкурс для ${rotationLabel(invalid.slot).toLowerCase()}`);
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      await dataApi.saveRotations(day, editItems);
      setMessage('✅ Ротації збережено!');
      setEditMode(false);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Помилка');
    } finally {
      setSaving(false);
    }
  };

  const updateItem = (slot: number, patch: Partial<RotationEdit>) => {
    setEditItems((prev) =>
      prev.map((item) => (item.slot === slot ? { ...item, ...patch } : item))
    );
  };

  const changeCompetition = (slot: number, competitionId: string) => {
    setEditItems((prev) =>
      prev.map((item) =>
        item.slot === slot ? { ...item, competitionId, teamIds: [] } : item
      )
    );
  };

  const getCompName = (id: string) =>
    competitions.find((c) => c.id === id)?.name ?? '';

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold">Ротації конкурсів</h2>
          <p className="text-blue-300 text-sm">
            {ROTATION_SLOTS} ротацій на {dayLabel(day).toLowerCase()}
          </p>
        </div>
        {isDirector && !editMode && (
          <button
            onClick={() => setEditMode(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm"
          >
            Редагувати
          </button>
        )}
      </div>

      <DaySelector value={day} onChange={(d) => { setDay(d); setEditMode(false); }} className="mb-6" />

      {loading ? (
        <p className="text-blue-300">Завантаження...</p>
      ) : editMode && isDirector ? (
        <div className="max-w-3xl space-y-4">
          {editItems.map((item) => (
            <div key={item.slot} className="bg-white/5 border border-white/10 rounded-xl p-4">
              <h3 className="font-semibold text-blue-200 mb-3">{rotationLabel(item.slot)}</h3>

              <label className="block text-sm text-blue-300 mb-1">Конкурс</label>
              <select
                value={item.competitionId}
                onChange={(e) => changeCompetition(item.slot, e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:outline-none mb-3"
              >
                {competitions.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>
                ))}
              </select>

              <p className="text-sm text-white/80 mb-3">
                <span className="text-blue-300">Обрано:</span>{' '}
                <strong>{getCompName(item.competitionId)}</strong>
                {item.teamIds.length > 0 && (
                  <span className="text-blue-300"> — {item.teamIds.length} команд</span>
                )}
              </p>

              <label className="block text-sm text-blue-300 mb-2">
                Команди, які йдуть на цей конкурс
              </label>
              <TeamPicker
                teams={teams}
                selected={item.teamIds}
                onChange={(teamIds) => updateItem(item.slot, { teamIds })}
              />
              {item.teamIds.length === 0 && (
                <p className="text-xs text-blue-300/60 mt-2">
                  Оберіть команди для «{getCompName(item.competitionId)}»
                </p>
              )}
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50"
            >
              {saving ? 'Збереження...' : 'Зберегти'}
            </button>
            <button
              onClick={() => { setEditMode(false); load(); }}
              className="px-6 py-2.5 rounded-lg bg-white/10 hover:bg-white/20"
            >
              Скасувати
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-3xl">
          <div className="space-y-4">
            {(rotations.length === ROTATION_SLOTS
              ? rotations
              : Array.from({ length: ROTATION_SLOTS }, (_, i) => {
                  const slot = i + 1;
                  return rotations.find((r) => r.slot === slot) ?? null;
                })
            ).map((rot, idx) => {
              const slot = rot?.slot ?? idx + 1;
              return (
                <div key={rot?.id ?? slot} className="bg-white/5 border border-white/10 rounded-xl px-4 py-4">
                  <h3 className="font-semibold text-lg text-white mb-3">
                    {rotationLabel(slot)}
                  </h3>

                  <div className="mb-3">
                    <p className="text-xs text-blue-300 uppercase tracking-wide mb-1">Конкурс</p>
                    <p className="font-medium text-blue-100">
                      {rot?.competition.name ?? '— не обрано —'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-blue-300 uppercase tracking-wide mb-2">Команди</p>
                    {rot && rot.teams.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {rot.teams.map(({ team }) => {
                          const isLight = ['#F9FAFB', '#EAB308', '#38BDF8'].includes(team.colorHex);
                          return (
                            <span
                              key={team.id}
                              className="px-2.5 py-1 rounded-full text-xs font-medium"
                              style={{ backgroundColor: team.colorHex, color: isLight ? '#1e293b' : '#fff' }}
                            >
                              {team.name}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-blue-300/60">Команди не обрані</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {message && (
        <p className={`mt-4 text-sm ${message.startsWith('✅') ? 'text-green-400' : 'text-red-400'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
