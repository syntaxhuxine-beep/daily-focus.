import { addDays, format, parseISO, subDays } from 'date-fns';
import { dayKey, type AppData, type DailyTarget, type Task } from './store';

export const toMin = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};
export const fromMin = (m: number) => {
  const x = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};
export const fmt12 = (s?: string) => {
  if (!s) return '';
  const [h, m] = s.split(':').map(Number);
  return format(new Date(2000, 0, 1, h, m), 'h:mm a');
};

export function plannedMinutes(t: Pick<Task, 'plannedStart' | 'plannedEnd' | 'plannedMinutes'>) {
  if (t.plannedStart && t.plannedEnd) {
    const diff = toMin(t.plannedEnd) - toMin(t.plannedStart);
    return diff <= 0 ? diff + 1440 : diff;
  }
  return t.plannedMinutes ?? 0;
}

export function elapsedMs(t: Task, nowMs = Date.now()) {
  const closed = (t.sessions ?? []).reduce((a, s) => a + (new Date(s.end).getTime() - new Date(s.start).getTime()), 0);
  return closed + (t.runningSince ? Math.max(0, nowMs - new Date(t.runningSince).getTime()) : 0);
}
export const actualMinutes = (t: Task, nowMs?: number) => Math.floor(elapsedMs(t, nowMs) / 60000);

export function fmtDuration(min: number) {
  const m = Math.round(min);
  if (m < 60) return `${m}m`;
  return m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`;
}
export function fmtClock(ms: number) {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

export const sortTasks = (ts: Task[]) =>
  [...ts].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.createdAt.localeCompare(b.createdAt));

export type TaskState = 'done' | 'running' | 'paused' | 'todo';
export const taskState = (t: Task): TaskState =>
  t.status === 'done' ? 'done' : t.runningSince ? 'running' : t.sessions?.length ? 'paused' : 'todo';

// ---------- Day metrics & streaks ----------
type DayBucket = { tasks: Task[]; focusMin: number; habits: number };

export function buildIndex(data: AppData) {
  const byDate = new Map<string, DayBucket>();
  const get = (k: string) => {
    if (!byDate.has(k)) byDate.set(k, { tasks: [], focusMin: 0, habits: 0 });
    return byDate.get(k)!;
  };
  data.tasks.forEach((t) => get(t.date).tasks.push(t));
  data.focusSessions.forEach((s) => (get(dayKey(new Date(s.endedAt))).focusMin += s.minutes));
  const habitIds = new Set(data.habits.map((h) => h.id));
  data.habitLogs.forEach((l) => habitIds.has(l.habitId) && get(l.date).habits++);
  const keys = [...byDate.keys()].sort();
  return { byDate, firstDate: keys[0] ?? null };
}
export type DataIndex = ReturnType<typeof buildIndex>;

export function dayMetrics(idx: DataIndex, key: string, nowMs = Date.now()) {
  const b = idx.byDate.get(key);
  const tasks = b?.tasks ?? [];
  const done = tasks.filter((t) => t.status === 'done').length;
  const taskMin = tasks.reduce((a, t) => a + actualMinutes(t, nowMs), 0);
  return {
    total: tasks.length,
    done,
    pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    plannedMin: tasks.reduce((a, t) => a + plannedMinutes(t), 0),
    taskMin,
    workedMin: taskMin + (b?.focusMin ?? 0),
    habits: b?.habits ?? 0,
  };
}
export type DayMetrics = ReturnType<typeof dayMetrics>;

export function targetProgress(m: DayMetrics, target: DailyTarget) {
  const value = target.metric === 'tasks' ? m.done : target.metric === 'minutes' ? m.workedMin : m.habits;
  return { value, met: value >= target.value, pct: Math.min(100, Math.round((value / Math.max(1, target.value)) * 100)) };
}

export function targetLabel(t: DailyTarget) {
  if (t.metric === 'minutes') return `${fmtDuration(t.value)} of focused work`;
  return `${t.value} ${t.metric === 'tasks' ? 'tasks' : 'habits'} completed`;
}

/** A day counts only when the target is met. Today only breaks the streak once it has ended. */
export function streakInfo(data: AppData, now: Date, asOf?: string) {
  const idx = buildIndex(data);
  const today = dayKey(now);
  const nowMs = now.getTime();
  const met = (k: string) => targetProgress(dayMetrics(idx, k, nowMs), data.dailyTarget).met;
  const first = idx.firstDate;
  const runEndingAt = (k: string) => {
    let n = 0;
    let d = parseISO(k);
    while (first && dayKey(d) >= first && met(dayKey(d))) {
      n++;
      d = subDays(d, 1);
    }
    return n;
  };
  const current = met(today) ? runEndingAt(today) : runEndingAt(dayKey(subDays(now, 1)));
  let best = 0;
  let run = 0;
  let daysMet = 0;
  if (first && first <= today) {
    for (let d = parseISO(first); dayKey(d) <= today; d = addDays(d, 1)) {
      const k = dayKey(d);
      if (met(k)) {
        run++;
        daysMet++;
        best = Math.max(best, run);
      } else if (k !== today) run = 0;
    }
  }
  const atDate = !asOf || asOf >= today ? current : runEndingAt(asOf);
  return { current, best, daysMet, atDate, metToday: met(today) };
}
