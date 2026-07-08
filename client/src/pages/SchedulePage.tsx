import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataApi } from '../lib/api';
import type { ScheduleItem } from '../lib/api';
import DaySelector from '../components/DaySelector';
import { dayLabel } from '../lib/constants';

const emptyItem = () => ({ time: '', title: '', description: '', order: 0 });

export default function SchedulePage() {
  const { user } = useAuth();
  const [day, setDay] = useState(2);
  const [items, setItems] = useState<{ time: string; title: string; description: string; order: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editMode, setEditMode] = useState(false);

  const load = () => {
    setLoading(true);
    dataApi.schedule(day)
      .then((data: ScheduleItem[]) => {
        if (data.length) {
          setItems(data.map((i) => ({
            time: i.time,
            title: i.title,
            description: i.description || '',
            order: i.order,
          })));
        } else {
          setItems([emptyItem()]);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [day]);

  if (!user) return <Navigate to="/login" replace />;

  const isDirector = user.role === 'DIRECTOR';

  const handleSave = async () => {
    const valid = items.filter((i) => i.time && i.title);
    if (!valid.length) {
      setMessage('Додайте хоча б один пункт розпорядку');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      await dataApi.saveSchedule(day, valid.map((item, idx) => ({ ...item, order: idx })));
      setMessage('✅ Розпорядок збережено!');
      setEditMode(false);
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Помилка');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold">Розпорядок дня</h2>
          <p className="text-blue-300 text-sm">{dayLabel(day)}</p>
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
        <div className="max-w-2xl space-y-4">
          {items.map((item, idx) => (
            <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex gap-3">
                <input
                  type="time"
                  value={item.time}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], time: e.target.value };
                    setItems(next);
                  }}
                  className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:outline-none"
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setItems(next);
                  }}
                  placeholder="Назва заходу"
                  className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:outline-none"
                />
                {items.length > 1 && (
                  <button
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    className="text-red-400 text-sm px-2"
                  >
                    ✕
                  </button>
                )}
              </div>
              <input
                type="text"
                value={item.description}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setItems(next);
                }}
                placeholder="Опис (необовʼязково)"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:outline-none text-sm"
              />
            </div>
          ))}

          <button
            onClick={() => setItems([...items, emptyItem()])}
            className="text-sm text-blue-300 hover:text-blue-200"
          >
            + Додати пункт
          </button>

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
        <div className="max-w-2xl">
          {items.filter((i) => i.time && i.title).length === 0 ? (
            <p className="text-blue-300">Розпорядок для {dayLabel(day).toLowerCase()} ще не додано</p>
          ) : (
            <div className="space-y-3">
              {items.filter((i) => i.time && i.title).map((item, idx) => (
                <div key={idx} className="flex gap-4 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                  <span className="text-blue-300 font-mono shrink-0 w-16">{item.time}</span>
                  <div>
                    <p className="font-medium">{item.title}</p>
                    {item.description && (
                      <p className="text-sm text-blue-300 mt-0.5">{item.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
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
