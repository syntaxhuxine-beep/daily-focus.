import { useCallback, useEffect, useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { uid, type CheckItem } from './studyStore';

export type IfThen = { id: string; obstacle: string; plan: string };
export type Goal = {
  id: string;
  title: string;
  category?: string;
  deadline?: string;
  motivation: string[];
  habitIds: string[];
  habitsText: string[];
  milestones: CheckItem[];
  progress: number; // legacy
  startDate?: string;
  days?: Record<string, 'done' | 'madeUp'>;
  resets?: number;
  bestRun?: number;
  reward: string;
  rewardClaimed?: boolean;
  outcome: string;
  anchor: string;
  emotion: string;
  ifThen: IfThen[];
  status: 'active' | 'done';
  createdAt: string;
  completedAt?: string;
};

const KEY = 'daily-focus:goals';
const read = (): Goal[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; } };

export const newGoal = (title: string, category?: string, deadline?: string): Goal => ({
  id: uid(), title, category, deadline, motivation: ['', '', ''], habitIds: [], habitsText: [], milestones: [],
  progress: 0, startDate: format(new Date(), 'yyyy-MM-dd'), days: {}, reward: '', outcome: '', anchor: '', emotion: '', ifThen: [], status: 'active', createdAt: new Date().toISOString(),
});

export const CHALLENGE_DAYS = 30;
export const goalStart = (g: Goal) => g.startDate ?? g.createdAt.slice(0, 10);
export const challengeDays = (g: Goal) =>
  Array.from({ length: CHALLENGE_DAYS }, (_, i) => format(addDays(parseISO(goalStart(g)), i), 'yyyy-MM-dd'));
export const MAX_MISS = 3;
export const daysDone = (g: Goal) => challengeDays(g).filter((d) => g.days?.[d]).length;
export const challengeComplete = (g: Goal) => daysDone(g) >= CHALLENGE_DAYS;
/** Longest run of consecutive missed past days, and the current trailing run. */
export function missRuns(g: Goal, today: string) {
  let run = 0, max = 0;
  for (const d of challengeDays(g)) {
    if (d >= today) break;
    run = g.days?.[d] ? 0 : run + 1;
    max = Math.max(max, run);
  }
  return { max, trailing: run };
}

/** Progress %: milestones drive it when present, otherwise the 30-day challenge. */
export const goalPct = (g: Goal) =>
  g.milestones.length ? Math.round((g.milestones.filter((m) => m.done).length / g.milestones.length) * 100) : Math.round((daysDone(g) / CHALLENGE_DAYS) * 100);

export function useGoals() {
  const [goals, setGoals] = useState(read);
  useEffect(() => {
    const on = (e: StorageEvent) => e.key === KEY && setGoals(read());
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  const write = useCallback((fn: (g: Goal[]) => Goal[]) => setGoals((prev) => {
    const next = fn(prev);
    localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  }), []);
  return {
    goals,
    add: (g: Goal) => write((gs) => [g, ...gs]),
    update: (id: string, patch: Partial<Goal>) => write((gs) => gs.map((g) => (g.id === id ? { ...g, ...patch } : g))),
    remove: (id: string) => write((gs) => gs.filter((g) => g.id !== id)),
  };
}
