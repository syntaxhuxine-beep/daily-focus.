import { format, subDays } from 'date-fns';
import { dayKey, type AppData } from './store';
import { actualMinutes } from './taskUtils';

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

export function todayStats(data: AppData, now: Date) {
  const today = dayKey(now);
  const tasks = data.tasks.filter((t) => t.date === today);
  const tasksDone = tasks.filter((t) => t.status === 'done').length;
  const habitIds = new Set(data.habits.map((h) => h.id));
  const habitsDone = new Set(
    data.habitLogs.filter((l) => l.date === today && habitIds.has(l.habitId)).map((l) => l.habitId)
  ).size;
  // Focus-timer minutes + task-timer minutes. The two timers can't run at once, so nothing is counted twice.
  const focusMinutes =
    data.focusSessions.filter((s) => dayKey(new Date(s.endedAt)) === today).reduce((sum, s) => sum + s.minutes, 0) +
    tasks.reduce((sum, t) => sum + actualMinutes(t, now.getTime()), 0);

  return {
    tasksTotal: tasks.length,
    tasksDone,
    taskPct: pct(tasksDone, tasks.length),
    habitsTotal: data.habits.length,
    habitsDone,
    habitPct: pct(habitsDone, data.habits.length),
    focusMinutes,
  };
}

/** Consecutive days (ending today, or yesterday if today isn't logged yet) with at least one habit checked. */
export function habitStreak(data: AppData, now: Date) {
  const days = new Set(data.habitLogs.map((l) => l.date));
  let d = days.has(dayKey(now)) ? now : subDays(now, 1);
  let streak = 0;
  while (days.has(dayKey(d))) {
    streak++;
    d = subDays(d, 1);
  }
  return streak;
}

export function weeklySeries(data: AppData, now: Date) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = subDays(now, 6 - i);
    const key = dayKey(date);
    return {
      label: format(date, 'EEE'),
      focus:
        data.focusSessions.filter((s) => dayKey(new Date(s.endedAt)) === key).reduce((a, s) => a + s.minutes, 0) +
        data.tasks.filter((t) => t.date === key).reduce((a, t) => a + actualMinutes(t, now.getTime()), 0),
      tasks: data.tasks.filter((t) => t.completedAt && dayKey(new Date(t.completedAt)) === key).length,
    };
  });
}

export type ActivityItem = { id: string; kind: 'task' | 'habit' | 'focus'; text: string; at: string };

export function recentActivity(data: AppData, limit = 6): ActivityItem[] {
  const habitName = new Map(data.habits.map((h) => [h.id, h.name]));
  const items: ActivityItem[] = [
    ...data.tasks
      .filter((t) => t.completedAt)
      .map((t) => ({ id: `t-${t.id}`, kind: 'task' as const, text: `Completed “${t.title}”`, at: t.completedAt! })),
    ...data.habitLogs
      .filter((l) => habitName.has(l.habitId))
      .map((l) => ({ id: `h-${l.habitId}-${l.date}`, kind: 'habit' as const, text: `Checked off ${habitName.get(l.habitId)}`, at: l.at })),
    ...data.focusSessions.map((s) => ({ id: `f-${s.id}`, kind: 'focus' as const, text: `Focused for ${s.minutes} min`, at: s.endedAt })),
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export function formatMinutes(min: number) {
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}
