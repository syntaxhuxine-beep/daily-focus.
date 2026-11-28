import { addDays, eachDayOfInterval, endOfMonth, format, parseISO, startOfMonth, subDays } from 'date-fns';
import { dayKey, type AppData, type Habit } from './store';

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

export function streaks(dates: Set<string>, now: Date) {
  let d = dates.has(dayKey(now)) ? now : subDays(now, 1);
  let current = 0;
  while (dates.has(dayKey(d))) {
    current++;
    d = subDays(d, 1);
  }
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of [...dates].sort()) {
    run = prev && dayKey(addDays(parseISO(prev), 1)) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = key;
  }
  return { current, best };
}

/** A habit is tracked from the earlier of its creation day or its first check-in. */
function startKey(h: Habit, dates: Set<string>) {
  const created = dayKey(new Date(h.createdAt));
  const first = [...dates].sort()[0];
  return first && first < created ? first : created;
}

export function monthStats(data: AppData, month: Date, now: Date) {
  const today = dayKey(now);
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }).map((date) => ({
    date,
    key: dayKey(date),
  }));
  const datesBy = new Map<string, Set<string>>(data.habits.map((h) => [h.id, new Set()]));
  data.habitLogs.forEach((l) => datesBy.get(l.habitId)?.add(l.date));
  const starts = new Map(data.habits.map((h) => [h.id, startKey(h, datesBy.get(h.id)!)]));
  const eligible = (h: Habit, key: string) => key <= today && key >= starts.get(h.id)!;
  const done = (h: Habit, key: string) => datesBy.get(h.id)!.has(key);

  const daily = days.map(({ date, key }) => {
    const elig = data.habits.filter((h) => eligible(h, key)).length;
    const completed = data.habits.filter((h) => done(h, key)).length;
    const future = key > today;
    return { key, date, label: format(date, 'd'), done: future ? null : completed, eligible: elig, pct: future || !elig ? null : pct(completed, elig) };
  });

  const perHabit = data.habits.map((h) => {
    const elig = days.filter((d) => eligible(h, d.key)).length;
    const completed = days.filter((d) => done(h, d.key)).length;
    const goal = Math.min(h.goal ?? days.length, days.length);
    return { habit: h, done: completed, eligible: elig, rate: pct(completed, elig), goal, goalPct: pct(Math.min(completed, goal), goal), ...streaks(datesBy.get(h.id)!, now) };
  });

  // Momentum: completion over the trailing 7 days (independent of month)
  let mDone = 0;
  let mElig = 0;
  for (let i = 0; i < 7; i++) {
    const key = dayKey(subDays(now, i));
    data.habits.forEach((h) => {
      if (key >= starts.get(h.id)!) { mElig++; if (done(h, key)) mDone++; }
    });
  }
  const todayDone = data.habits.filter((h) => done(h, today)).length;
  const totalGoal = perHabit.reduce((a, p) => a + p.goal, 0);
  const goalDone = perHabit.reduce((a, p) => a + Math.min(p.done, p.goal), 0);
  const end = endOfMonth(month);
  const daysLeft = today > dayKey(end) ? 0 : today < dayKey(startOfMonth(month)) ? days.length : end.getDate() - now.getDate();

  const offset = (startOfMonth(month).getDay() + 6) % 7; // Monday-start weeks
  const weeks: { label: string; done: number; eligible: number; pct: number | null }[] = [];
  daily.forEach((d) => {
    const w = Math.floor((d.date.getDate() - 1 + offset) / 7);
    weeks[w] ??= { label: '', done: 0, eligible: 0, pct: null };
    const wk = weeks[w];
    wk.label = wk.label ? `${wk.label.split('–')[0]}–${format(d.date, 'MMM d')}` : format(d.date, 'MMM d');
    wk.done += d.done ?? 0;
    wk.eligible += d.eligible;
  });
  weeks.forEach((w) => (w.pct = w.eligible ? pct(w.done, w.eligible) : null));

  const totalDone = daily.reduce((a, d) => a + (d.done ?? 0), 0);
  const totalEligible = daily.reduce((a, d) => a + d.eligible, 0);
  const tracked = daily.filter((d) => d.eligible > 0);

  const nowWeek = Math.floor((now.getDate() - 1 + offset) / 7);
  const curWeek = days.some((d) => d.key === today) ? weeks[nowWeek] : null;

  return {
    momentum: pct(mDone, mElig),
    dailyPct: pct(todayDone, data.habits.length),
    weeklyPct: curWeek?.pct ?? 0,
    monthlyPct: pct(goalDone, totalGoal),
    totalGoal,
    goalDone,
    remaining: Math.max(totalGoal - goalDone, 0),
    daysLeft,
    offset,
    days,
    daily,
    perHabit,
    weeks,
    totalDone,
    overallPct: pct(totalDone, totalEligible),
    hasTrackedDays: tracked.length > 0,
    perfectDays: tracked.filter((d) => d.done === d.eligible).length,
    trackedDays: tracked.length,
    bestStreak: Math.max(0, ...perHabit.map((p) => p.current)),
    isDone: (habitId: string, key: string) => datesBy.get(habitId)?.has(key) ?? false,
  };
}

export type MonthStats = ReturnType<typeof monthStats>;
