import { useCallback, useEffect, useState } from 'react';

export type CheckItem = { id: string; text: string; done: boolean };
export type Breakdown = { id: string; title: string; steps: CheckItem[] };
export type StudyDay = {
  highlight: string;
  schedule: Record<string, string>;
  scheduleDone: Record<string, boolean>;
  priorities: CheckItem[];
  breakdown: Breakdown[];
  positivity: { water: number; checks?: Record<string, boolean>; [legacy: string]: unknown };
  mood?: number;
  studyMinutes: number;
  notes: string;
  gratitude: string[];
};
export type PositivityItem = { id: string; label: string };

const KEY = 'daily-focus:study';
const CHECKS_KEY = 'daily-focus:study-checks';
export const uid = () => Math.random().toString(36).slice(2, 10);
export const emptyDay = (): StudyDay => ({
  highlight: '', schedule: {}, scheduleDone: {}, priorities: [], breakdown: [],
  positivity: { water: 0, checks: {} },
  studyMinutes: 0, notes: '', gratitude: ['', '', ''],
});
export const DEFAULT_CHECKS: PositivityItem[] = [
  { id: 'workout', label: 'Workout' }, { id: 'wakeEarly', label: 'Wake up early' }, { id: 'sleepEnough', label: 'Sleep enough' },
];
/** Supports older saved days that stored checks directly on `positivity`. */
export const isChecked = (d: StudyDay, id: string) => d.positivity.checks?.[id] ?? d.positivity[id] === true;

export const dayProgress = (d: StudyDay) => {
  const items = [...d.priorities, ...d.breakdown.flatMap((b) => b.steps)];
  return { total: items.length, done: items.filter((i) => i.done).length };
};

const read = (): Record<string, StudyDay> => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; }
};
const readChecks = (): PositivityItem[] => {
  try { return JSON.parse(localStorage.getItem(CHECKS_KEY)!) ?? DEFAULT_CHECKS; } catch { return DEFAULT_CHECKS; }
};

function useSynced<T>(key: string, reader: () => T) {
  const [v, setV] = useState(reader);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === key && setV(reader());
    const onLocalUpdate = (e: Event) => (e as CustomEvent<{ key?: string }>).detail?.key === key && setV(reader());
    window.addEventListener('storage', onStorage);
    window.addEventListener('daily-focus:local-storage-updated', onLocalUpdate);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('daily-focus:local-storage-updated', onLocalUpdate); };
  }, [key, reader]);
  return [v, setV] as const;
}

export function useStudyDay(date: string) {
  const [all, setAll] = useSynced(KEY, read);
  const day: StudyDay = { ...emptyDay(), ...all[date] };
  const update = useCallback((fn: (d: StudyDay) => StudyDay) => {
    setAll((prev) => {
      const next = { ...prev, [date]: fn({ ...emptyDay(), ...prev[date] }) };
      localStorage.setItem(KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('daily-focus:local-storage-updated', { detail: { key: KEY } }));
      return next;
    });
  }, [date, setAll]);
  return { day, all, update };
}

export function usePositivityItems() {
  const [items, setItems] = useSynced(CHECKS_KEY, readChecks);
  const save = useCallback((next: PositivityItem[]) => {
    localStorage.setItem(CHECKS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('daily-focus:local-storage-updated', { detail: { key: CHECKS_KEY } }));
    setItems(next);
  }, [setItems]);
  return { items, save };
}
