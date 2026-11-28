import { subDays, format } from 'date-fns';
import { TECH_LABEL, isFocus, localDay, type LabSession, type Technique } from './labStore';

const dayOf = (s: LabSession) => localDay(new Date(s.endedAt));

export function labSeries(sessions: LabSession[], days: number) {
  return Array.from({ length: days }, (_, i) => {
    const d = subDays(new Date(), days - 1 - i);
    const k = localDay(d);
    const list = sessions.filter((s) => dayOf(s) === k);
    const focus = list.filter(isFocus);
    const rated = list.filter((s) => s.rating);
    return {
      key: k,
      label: format(d, days > 7 ? 'd MMM' : 'EEE'),
      minutes: Math.round(focus.reduce((a, s) => a + s.actualSec, 0) / 60),
      planned: focus.reduce((a, s) => a + s.plannedMin, 0),
      completed: focus.filter((s) => s.completed).length,
      rating: rated.length ? +(rated.reduce((a, s) => a + s.rating!, 0) / rated.length).toFixed(1) : null,
    };
  });
}

export function labToday(sessions: LabSession[]) {
  const today = localDay();
  const list = sessions.filter((s) => dayOf(s) === today);
  const focus = list.filter(isFocus);
  const days = new Set(sessions.filter((s) => isFocus(s) && s.actualSec >= 60).map(dayOf));
  let streak = 0;
  for (let i = days.has(today) ? 0 : 1; days.has(localDay(subDays(new Date(), i))); i++) streak++;
  return {
    minutes: Math.round(focus.reduce((a, s) => a + s.actualSec, 0) / 60),
    completed: focus.filter((s) => s.completed).length,
    streak,
    techniques: new Set(list.map((s) => s.technique)).size,
  };
}

export function topTechniques(sessions: LabSession[]) {
  const m = new Map<Technique, number>();
  sessions.forEach((s) => m.set(s.technique, (m.get(s.technique) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => ({ name: TECH_LABEL[t], count: n }));
}
