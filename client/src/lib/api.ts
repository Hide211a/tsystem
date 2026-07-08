export interface User {
  id: string;
  username: string;
  name: string;
  role: 'DIRECTOR' | 'MENTOR';
  competitionId: string | null;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  colorHex: string;
  order: number;
}

export interface Competition {
  id: string;
  name: string;
  order: number;
}

export interface Score {
  id: string;
  teamId: string;
  competitionId: string;
  day: number;
  points: number;
  evaluatorName: string;
  team: Team;
  competition: Competition;
}

export interface Penalty {
  id: string;
  teamId: string;
  points: number;
  reason: string | null;
  team: Team;
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  day: number;
  time: string;
  title: string;
  description: string | null;
  order: number;
}

export interface DayRotation {
  id: string;
  day: number;
  slot: number;
  competitionId: string;
  competition: Competition;
  teams: { team: Team }[];
}

export interface SummaryScore {
  id: string;
  teamId: string;
  day: number;
  points: number;
  evaluatorName: string;
  team: Team;
}

export interface LeaderboardEntry {
  team: Team;
  scores: Record<string, number | null>;
  competitionTotal: number;
  summaryTotal: number;
  penaltyTotal: number;
  total: number;
}

const API_URL = import.meta.env.VITE_API_URL || '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Сервер недоступний. Перевірте, чи запущений backend.');
  }

  let data: { error?: string };
  try {
    data = await res.json();
  } catch {
    throw new Error(`Помилка сервера (${res.status})`);
  }

  if (!res.ok) throw new Error(data.error || 'Помилка запиту');
  return data as T;
}

export const authApi = {
  login: (username: string, password: string) =>
    api<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => api<{ user: User }>('/auth/me'),
};

export const dataApi = {
  teams: () => api<Team[]>('/teams'),
  competitions: () => api<Competition[]>('/competitions'),
  scores: (competitionId?: string, day?: number) => {
    const params = new URLSearchParams();
    if (competitionId) params.set('competitionId', competitionId);
    if (day) params.set('day', String(day));
    const q = params.toString();
    return api<Score[]>(`/scores${q ? `?${q}` : ''}`);
  },
  saveScores: (
    competitionId: string,
    day: number,
    evaluatorName: string,
    scores: { teamId: string; points: number }[]
  ) =>
    api<{ saved: number }>('/scores/bulk', {
      method: 'POST',
      body: JSON.stringify({ competitionId, day, evaluatorName, scores }),
    }),
  saveSummaryScores: (
    day: number,
    evaluatorName: string,
    scores: { teamId: string; points: number }[]
  ) =>
    api<{ saved: number }>('/summary-scores/bulk', {
      method: 'POST',
      body: JSON.stringify({ day, evaluatorName, scores }),
    }),
  summaryScores: (day?: number) =>
    api<SummaryScore[]>(`/summary-scores${day ? `?day=${day}` : ''}`),
  penalties: () => api<Penalty[]>('/penalties'),
  addPenalty: (teamId: string, points: number, reason?: string) =>
    api<Penalty>('/penalties', {
      method: 'POST',
      body: JSON.stringify({ teamId, points, reason }),
    }),
  deletePenalty: (id: string) =>
    api<{ ok: boolean }>(`/penalties/${id}`, { method: 'DELETE' }),
  leaderboard: () =>
    api<{
      teams: Team[];
      competitions: Competition[];
      leaderboard: LeaderboardEntry[];
    }>('/leaderboard'),
  schedule: (day?: number) =>
    api<ScheduleItem[]>(`/schedule${day ? `?day=${day}` : ''}`),
  saveSchedule: (day: number, items: { time: string; title: string; description?: string; order: number }[]) =>
    api<ScheduleItem[]>(`/schedule/admin/${day}`, {
      method: 'PUT',
      body: JSON.stringify({ items }),
    }),
  rotations: (day?: number) =>
    api<DayRotation[]>(`/rotations${day ? `?day=${day}` : ''}`),
  saveRotations: (day: number, items: { slot: number; competitionId: string; teamIds: string[] }[]) =>
    api<DayRotation[]>(`/rotations/admin/${day}`, {
      method: 'PUT',
      body: JSON.stringify({ items }),
    }),
};
