import {
  addDays, addMonths, addWeeks, addYears, eachDayOfInterval, eachMonthOfInterval, endOfDay, endOfMonth, endOfWeek, endOfYear,
  format, startOfDay, startOfMonth, startOfWeek, startOfYear,
} from 'date-fns';
import { dayKey, type AppData, type Task } from './store';
import { actualMinutes, buildIndex, dayMetrics, plannedMinutes, targetProgress } from './taskUtils';

export type Range = 'day' | 'week' | 'month' | 'year';

const SHIFT = { day: addDays, week: addWeeks, month: addMonths, year: addYears };
const START = { day: startOfDay, week: (d: Date) => startOfWeek(d, { weekStartsOn: 1 }), month: startOfMonth, year: startOfYear };
const END = { day: endOfDay, week: (d: Date) => endOfWeek(d, { weekStartsOn: 1 }), month: endOfMonth, year: endOfYear };

export function rangeBounds(range: Range, offset: number, now: Date) {
  const a = SHIFT[range](now, offset);
  const start = START[range](a);
  const end = END[range](a);
  const label = range === 'day' ? format(start, 'EEE, d MMM yyyy')
    : range === 'week' ? `${format(start, 'd MMM')} – ${format(end, 'd MMM yyyy')}`
    : range === 'month' ? format(start, 'MMMM yyyy') : format(start, 'yyyy');
  return { start, end, startKey: dayKey(start), endKey: dayKey(end), label };
}

export function rangeStats(data: AppData, range: Range, offset: number, now: Date) {
  const b = rangeBounds(range, offset, now);
  const nowMs = now.getTime();
  const today = dayKey(now);
  const idx = buildIndex(data);
  const inRange = (k: string) => k >= b.startKey && k <= b.endKey;
  const tasks = data.tasks.filter((t) => inRange(t.date));
  const done = tasks.filter((t) => t.status === 'done');
  const taskMin = tasks.reduce((a, t) => a + actualMinutes(t, nowMs), 0);
  const focusMin = data.focusSessions.filter((s) => inRange(dayKey(new Date(s.endedAt)))).reduce((a, s) => a + s.minutes, 0);

  const pastKeys = eachDayOfInterval({ start: b.start, end: b.end }).map((d) => dayKey(d)).filter((k) => k <= today);
  const targetDays = pastKeys.filter((k) => targetProgress(dayMetrics(idx, k, nowMs), data.dailyTarget).met).length;

  const bucketOf = (ts: Task[], label: string, key?: string) => {
    const d = ts.filter((t) => t.status === 'done').length;
    return {
      label, key,
      planned: +(ts.reduce((a, t) => a + plannedMinutes(t), 0) / 60).toFixed(2),
      actual: +(ts.reduce((a, t) => a + actualMinutes(t, nowMs), 0) / 60).toFixed(2),
      pct: ts.length ? Math.round((d / ts.length) * 100) : null,
      done: d,
      total: ts.length,
    };
  };
  const buckets = range === 'day'
    ? tasks.map((t) => bucketOf([t], t.title.length > 14 ? `${t.title.slice(0, 13)}…` : t.title))
    : range === 'year'
      ? eachMonthOfInterval({ start: b.start, end: b.end }).map((m) => bucketOf(tasks.filter((t) => t.date.startsWith(format(m, 'yyyy-MM'))), format(m, 'MMM')))
      : eachDayOfInterval({ start: b.start, end: b.end }).map((d) => bucketOf(tasks.filter((t) => t.date === dayKey(d)), format(d, range === 'week' ? 'EEE' : 'd'), dayKey(d)));

  const cats = new Map<string, { name: string; color?: string; actual: number; planned: number; done: number }>();
  tasks.forEach((t) => {
    const c = data.taskCategories.find((x) => x.id === t.categoryId);
    const k = c?.id ?? 'none';
    const e = cats.get(k) ?? { name: c?.name ?? 'Uncategorised', color: c?.color, actual: 0, planned: 0, done: 0 };
    e.actual += actualMinutes(t, nowMs);
    e.planned += plannedMinutes(t);
    e.done += t.status === 'done' ? 1 : 0;
    cats.set(k, e);
  });
  const categories = [...cats.values()].sort((a, b2) => b2.actual - a.actual || b2.done - a.done);

  const sessions = tasks.flatMap((t) => t.sessions ?? []);
  const sessionMin = sessions.reduce((a, s) => a + (new Date(s.end).getTime() - new Date(s.start).getTime()) / 60000, 0);

  return {
    bounds: b,
    tasks,
    total: tasks.length,
    done: done.length,
    remaining: tasks.length - done.length,
    pct: tasks.length ? Math.round((done.length / tasks.length) * 100) : 0,
    plannedMin: tasks.reduce((a, t) => a + plannedMinutes(t), 0),
    taskMin,
    workedMin: taskMin + focusMin,
    focusMin,
    targetDays,
    trackedDays: pastKeys.length,
    buckets,
    categories,
    topCategory: categories.find((c) => c.actual > 0 || c.done > 0),
    started: tasks.filter((t) => t.sessions?.length || t.runningSince).length,
    sessionCount: sessions.length,
    avgSession: sessions.length ? Math.round(sessionMin / sessions.length) : 0,
  };
}
export type RangeStats = ReturnType<typeof rangeStats>;
