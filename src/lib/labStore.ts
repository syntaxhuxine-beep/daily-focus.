import { useSyncExternalStore } from 'react';
import { format } from 'date-fns';

export type Technique = 'pomodoro' | 'single' | 'block' | 'meditation' | 'visual' | 'breathing' | 'gaze' | 'movement';
export const FOCUS_TECHNIQUES: Technique[] = ['pomodoro', 'single', 'block'];
export const TECH_LABEL: Record<Technique, string> = {
  pomodoro: 'Pomodoro', single: 'Single-tasking', block: 'Time block', meditation: 'Mindfulness',
  visual: 'Visual focus', breathing: 'Deep breathing', gaze: 'Gaze anchoring', movement: 'Walk / stretch',
};

export type LabSession = {
  id: string; technique: Technique; label: string; taskId?: string;
  plannedMin: number; actualSec: number; completed: boolean;
  rating?: number; notes?: string; startedAt: string; endedAt: string;
};
export type ActiveTimer = {
  id: string; technique: Technique; label: string; taskId?: string; blockId?: string;
  plannedMin: number; startedAt: number; pausedAt: number | null; pausedTotal: number;
  phase?: 'focus' | 'short' | 'long';
};
export type TimeBlock = { id: string; title: string; description?: string; date: string; start: string; end: string; taskId?: string; done?: boolean };
export type QuickTask = { id: string; text: string; done: boolean; createdAt: string };
export type ChecklistItem = { id: string; label: string; required: boolean };
export type WellnessEntry = { sleep?: number; water: number; movement: number; stretch: number; meals: number };
export type Targets = { sleep: number; water: number; movement: number; stretch: number; meals: number };

export type LabData = {
  sessions: LabSession[];
  active: ActiveTimer | null;
  pending: LabSession | null;
  pomo: { focus: number; short: number; long: number; longEvery: number; sound: boolean; cycle: number };
  blocks: TimeBlock[];
  quick: QuickTask[];
  checklist: ChecklistItem[];
  checked: { date: string; ids: string[] };
  targets: Targets;
  wellness: Record<string, WellnessEntry>;
  moveReminder: { enabled: boolean; minutes: number };
};

const KEY = 'daily-focus:lab';
export const labId = () => crypto.randomUUID();
export const localDay = (d: Date = new Date()) => format(d, 'yyyy-MM-dd');

const DEFAULT_CHECKLIST = [
  'Silence unnecessary notifications', 'Put distracting devices away', 'Close unrelated browser tabs', 'Clear my desk',
  'Prepare water', 'Open the required materials', 'Choose one specific task', 'Set a realistic focus duration',
];
const DEFAULTS: LabData = {
  sessions: [], active: null, pending: null,
  pomo: { focus: 25, short: 5, long: 15, longEvery: 4, sound: true, cycle: 0 },
  blocks: [], quick: [],
  checklist: DEFAULT_CHECKLIST.map((label) => ({ id: label, label, required: true })),
  checked: { date: '', ids: [] },
  targets: { sleep: 8, water: 8, movement: 30, stretch: 3, meals: 3 },
  wellness: {},
  moveReminder: { enabled: false, minutes: 50 },
};

function read(): LabData {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { ...DEFAULTS, ...p, pomo: { ...DEFAULTS.pomo, ...p.pomo }, targets: { ...DEFAULTS.targets, ...p.targets } };
  } catch { return DEFAULTS; }
}

let state = read();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
window.addEventListener('storage', (e) => { if (e.key === KEY) { state = read(); emit(); } });

export function setLab(fn: (d: LabData) => LabData) {
  state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full — keep in memory */ }
  emit();
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const useLab = () => useSyncExternalStore(subscribe, () => state);

// ---------- timer helpers (timestamp based) ----------
export const elapsedMs = (a: ActiveTimer, now = Date.now()) => Math.max(0, (a.pausedAt ?? now) - a.startedAt - a.pausedTotal);
export const startTimer = (t: Omit<ActiveTimer, 'id' | 'startedAt' | 'pausedAt' | 'pausedTotal'>) =>
  setLab((d) => ({ ...d, active: { ...t, id: labId(), startedAt: Date.now(), pausedAt: null, pausedTotal: 0 } }));
export const pauseTimer = () => setLab((d) => (d.active && !d.active.pausedAt ? { ...d, active: { ...d.active, pausedAt: Date.now() } } : d));
export const resumeTimer = () =>
  setLab((d) => (d.active?.pausedAt ? { ...d, active: { ...d.active, pausedTotal: d.active.pausedTotal + Date.now() - d.active.pausedAt, pausedAt: null } } : d));
export const clearTimer = () => setLab((d) => ({ ...d, active: null }));

/** Saves a session once (dedupe by id). */
export const addLabSession = (s: LabSession) =>
  setLab((d) => (d.sessions.some((x) => x.id === s.id) ? d : { ...d, sessions: [...d.sessions, s] }));

export const isFocus = (s: LabSession) => FOCUS_TECHNIQUES.includes(s.technique);

export function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 660; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.4);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.45);
    });
  } catch { /* audio unavailable */ }
}
