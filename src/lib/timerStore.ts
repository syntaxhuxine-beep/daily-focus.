import { useSyncExternalStore } from 'react';

export type TimerMode = 'timer' | 'clock' | 'pomodoro' | 'stopwatch';
export type TimerState = {
  mode: TimerMode;
  duration: number;
  remaining: number;
  elapsed: number;
  running: boolean;
  pomodoroBreak: boolean;
  sound: boolean;
  endAt: number | null;
  startedAt: number | null;
  timerDuration: number;
  timerRemaining: number;
  pomodoroFocusDuration: number;
  pomodoroBreakDuration: number;
  pomodoroRemaining: number;
  timerRunning: boolean;
  timerEndAt: number | null;
  pomodoroRunning: boolean;
  pomodoroEndAt: number | null;
  stopwatchRunning: boolean;
};
const KEY = 'daily-focus:timer-v4';
const defaults: TimerState = {
  mode: 'timer', duration: 1500, remaining: 1500, elapsed: 0, running: false,
  pomodoroBreak: false, sound: true, endAt: null, startedAt: null,
  timerDuration: 1500, timerRemaining: 1500,
  pomodoroFocusDuration: 1500, pomodoroBreakDuration: 300, pomodoroRemaining: 1500,
  timerRunning: false, timerEndAt: null, pomodoroRunning: false, pomodoroEndAt: null, stopwatchRunning: false,
};
function load(): TimerState {
  try {
    const raw = localStorage.getItem(KEY) || localStorage.getItem('daily-focus:timer-v3') || localStorage.getItem('daily-focus:timer-v2') || '{}';
    const parsed = JSON.parse(raw);
    const saved = { ...defaults, ...parsed } as TimerState;
    if (parsed.timerRunning === undefined) saved.timerRunning = saved.mode === 'timer' && Boolean(parsed.running);
    if (parsed.timerEndAt === undefined) saved.timerEndAt = saved.mode === 'timer' ? (parsed.endAt ?? null) : null;
    if (parsed.pomodoroRunning === undefined) saved.pomodoroRunning = saved.mode === 'pomodoro' && Boolean(parsed.running);
    if (parsed.pomodoroEndAt === undefined) saved.pomodoroEndAt = saved.mode === 'pomodoro' ? (parsed.endAt ?? null) : null;
    if (parsed.stopwatchRunning === undefined) saved.stopwatchRunning = saved.mode === 'stopwatch' && Boolean(parsed.running);
    // Migrate older single-duration sessions without coupling timer and Pomodoro.
    if (!parsed.timerDuration) saved.timerDuration = parsed.duration ?? defaults.timerDuration;
    if (!parsed.timerRemaining) saved.timerRemaining = parsed.remaining ?? saved.timerDuration;
    if (!parsed.pomodoroFocusDuration) saved.pomodoroFocusDuration = defaults.pomodoroFocusDuration;
    if (!parsed.pomodoroBreakDuration) saved.pomodoroBreakDuration = defaults.pomodoroBreakDuration;
    if (!parsed.pomodoroRemaining) saved.pomodoroRemaining = saved.pomodoroFocusDuration;
    if (saved.mode === 'timer') { saved.duration = saved.timerDuration; saved.remaining = saved.timerRemaining; saved.running = saved.timerRunning ?? saved.running; saved.endAt = saved.timerEndAt ?? saved.endAt; }
    if (saved.mode === 'pomodoro') { saved.duration = saved.pomodoroBreak ? saved.pomodoroBreakDuration : saved.pomodoroFocusDuration; saved.remaining = saved.pomodoroRemaining; saved.running = saved.pomodoroRunning ?? saved.running; saved.endAt = saved.pomodoroEndAt ?? saved.endAt; }
    if (saved.mode === 'stopwatch') saved.running = saved.stopwatchRunning ?? saved.running;
    const now = Date.now();
    if (saved.running && saved.mode !== 'clock') {
      if (saved.mode === 'stopwatch') {
        // elapsed is the accumulated time at the last start/resume; keep the
        // original start reference so sub-second ticks add up correctly.
        if (saved.startedAt) saved.elapsed += Math.max(0, Math.floor((now - saved.startedAt) / 1000));
        saved.startedAt = now;
      } else if (saved.endAt) {
        saved.remaining = Math.max(0, Math.ceil((saved.endAt - now) / 1000));
        if (saved.remaining === 0) { saved.running = false; saved.endAt = null; }
      if (saved.mode === 'timer') { saved.timerRemaining = saved.remaining; saved.timerRunning = saved.running; saved.timerEndAt = saved.endAt; }
      if (saved.mode === 'pomodoro') { saved.pomodoroRemaining = saved.remaining; saved.pomodoroRunning = saved.running; saved.pomodoroEndAt = saved.endAt; }
      }
    }
    return saved;
  } catch { return defaults; }
}
let state = load();
let lastTick = Date.now();
let stopwatchAnchorElapsed = state.elapsed;
const listeners = new Set<() => void>();
function emit() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep current session in memory */ }
  listeners.forEach((fn) => fn());
}
function playEndSound() {
  if (!state.sound || typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext;
    if (Ctx) { const ctx = new Ctx(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.frequency.value = 660; gain.gain.value = .08; osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .35); }
  } catch { /* sound unavailable */ }
}
function tick() {
  const now = Date.now();
  if (now - lastTick < 250) return;
  lastTick = now;
  if (!state.running || state.mode === 'clock') return;
  if (state.mode === 'stopwatch') {
    if (state.startedAt) state.elapsed = stopwatchAnchorElapsed + Math.max(0, Math.floor((now - state.startedAt) / 1000));
  } else if (state.endAt) {
    state.remaining = Math.max(0, Math.ceil((state.endAt - now) / 1000));
    if (state.mode === 'timer') { state.timerRemaining = state.remaining; state.timerEndAt = state.endAt; state.timerRunning = state.running; }
    if (state.mode === 'pomodoro') { state.pomodoroRemaining = state.remaining; state.pomodoroEndAt = state.endAt; state.pomodoroRunning = state.running; }
    if (state.remaining === 0) {
      state.running = false;
      state.endAt = null;
      state.startedAt = null;
      if (state.mode === 'timer') { state.timerRunning = false; state.timerEndAt = null; state.timerRemaining = 0; }
      if (state.mode === 'pomodoro') {
        state.pomodoroRunning = false; state.pomodoroEndAt = null;
        const isBreak = !state.pomodoroBreak;
        state.pomodoroBreak = isBreak;
        state.duration = isBreak ? state.pomodoroBreakDuration : state.pomodoroFocusDuration;
        state.remaining = state.duration;
        state.pomodoroRemaining = state.remaining;
      }
      playEndSound();
    }
  }
  emit();
}
if (typeof window !== 'undefined') {
  window.setInterval(tick, 250);
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) {
      try { state = { ...defaults, ...JSON.parse(e.newValue) }; stopwatchAnchorElapsed = state.elapsed; lastTick = Date.now(); listeners.forEach((fn) => fn()); } catch { /* ignore invalid external state */ }
    }
  });
  window.addEventListener('pageshow', () => {
    if (state.running && state.mode !== 'stopwatch' && state.mode !== 'clock' && state.endAt) state.remaining = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
    lastTick = Date.now();
    emit();
  });
}
const subscribe = (fn: () => void) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useTimerState = () => useSyncExternalStore(subscribe, () => state);

export function updateTimer(patch: Partial<TimerState>) {
  const wasRunning = state.running;
  state = { ...state, ...patch };
  const now = Date.now();
  if (patch.running !== undefined) {
    if (patch.running) {
      if (state.mode === 'stopwatch') { stopwatchAnchorElapsed = state.elapsed; state.startedAt = now; state.stopwatchRunning = true; }
      else if (state.mode !== 'clock') {
        state.endAt = now + Math.max(0, state.remaining) * 1000;
        if (state.mode === 'timer') { state.timerRunning = true; state.timerEndAt = state.endAt; }
        if (state.mode === 'pomodoro') { state.pomodoroRunning = true; state.pomodoroEndAt = state.endAt; }
      }
    } else {
      if (state.mode === 'stopwatch' && state.startedAt) {
        state.elapsed = stopwatchAnchorElapsed + Math.max(0, Math.floor((now - state.startedAt) / 1000));
        stopwatchAnchorElapsed = state.elapsed;
        state.stopwatchRunning = false;
      }
      if (state.mode === 'timer') { state.timerRunning = false; state.timerEndAt = null; state.timerRemaining = state.remaining; }
      if (state.mode === 'pomodoro') { state.pomodoroRunning = false; state.pomodoroEndAt = null; state.pomodoroRemaining = state.remaining; }
      state.endAt = null;
      state.startedAt = null;
    }
  } else if (!wasRunning && state.running && state.mode !== 'clock') {
    if (state.mode === 'stopwatch') { stopwatchAnchorElapsed = state.elapsed; state.startedAt = now; }
    else state.endAt = now + Math.max(0, state.remaining) * 1000;
  }
  lastTick = now;
  emit();
}
export function chooseTimerMode(mode: TimerMode) {
  if (mode === state.mode) return;
  const now = Date.now();
  const next = { ...state, mode };

  // Persist the outgoing mode's own running state and deadline.
  if (state.mode === 'timer') {
    next.timerDuration = state.duration;
    next.timerRemaining = state.running && state.timerEndAt ? Math.max(0, Math.ceil((state.timerEndAt - now) / 1000)) : state.remaining;
    next.timerRunning = state.running;
    next.timerEndAt = state.running ? state.endAt : null;
  } else if (state.mode === 'pomodoro') {
    next.pomodoroRemaining = state.running && state.pomodoroEndAt ? Math.max(0, Math.ceil((state.pomodoroEndAt - now) / 1000)) : state.remaining;
    next.pomodoroRunning = state.running;
    next.pomodoroEndAt = state.running ? state.endAt : null;
  } else if (state.mode === 'stopwatch') {
    if (state.running && state.startedAt) next.elapsed = stopwatchAnchorElapsed + Math.max(0, Math.floor((now - state.startedAt) / 1000));
    next.stopwatchRunning = state.running;
  }

  // Load the target mode's independent state. A countdown keeps its original
  // deadline, so time continues passing while another mode is on screen.
  if (mode === 'timer') {
    next.duration = next.timerDuration;
    next.endAt = next.timerEndAt;
    next.running = next.timerRunning;
    next.remaining = next.timerRunning && next.timerEndAt ? Math.max(0, Math.ceil((next.timerEndAt - now) / 1000)) : next.timerRemaining;
    if (next.running && next.remaining === 0) { next.running = false; next.timerRunning = false; next.timerEndAt = null; next.timerRemaining = 0; }
  } else if (mode === 'pomodoro') {
    next.duration = next.pomodoroBreak ? next.pomodoroBreakDuration : next.pomodoroFocusDuration;
    next.endAt = next.pomodoroEndAt;
    next.running = next.pomodoroRunning;
    next.remaining = next.pomodoroRunning && next.pomodoroEndAt ? Math.max(0, Math.ceil((next.pomodoroEndAt - now) / 1000)) : next.pomodoroRemaining;
    if (next.running && next.remaining === 0) {
      next.running = false; next.pomodoroRunning = false; next.pomodoroEndAt = null;
      next.pomodoroBreak = !next.pomodoroBreak;
      next.duration = next.pomodoroBreak ? next.pomodoroBreakDuration : next.pomodoroFocusDuration;
      next.remaining = next.duration; next.pomodoroRemaining = next.remaining;
    }
  } else if (mode === 'stopwatch') {
    next.running = next.stopwatchRunning;
    next.startedAt = next.running ? now : null;
    stopwatchAnchorElapsed = next.elapsed;
    next.endAt = null;
  } else {
    next.running = false;
    next.endAt = null;
    next.startedAt = null;
  }

  state = next;
  lastTick = now;
  emit();
}
export function resetTimer() {
  if (state.mode === 'pomodoro') {
    const duration = state.pomodoroBreak ? state.pomodoroBreakDuration : state.pomodoroFocusDuration;
    updateTimer({ running: false, duration, remaining: duration, pomodoroRemaining: duration, endAt: null, startedAt: null });
    return;
  }
  if (state.mode === 'timer') {
    updateTimer({ running: false, remaining: state.timerDuration, timerRemaining: state.timerDuration, duration: state.timerDuration, elapsed: 0, endAt: null, startedAt: null });
    return;
  }
  updateTimer({ running: false, elapsed: 0, endAt: null, startedAt: null });
}
export function setTimerDuration(hours: number, minutes: number, seconds: number) {
  const duration = Math.min(3599999, Math.max(1, Math.floor(hours) * 3600 + Math.floor(minutes) * 60 + Math.floor(seconds)));
  if (state.mode === 'pomodoro') {
    updateTimer({ pomodoroFocusDuration: duration, pomodoroRemaining: duration, duration, remaining: duration, pomodoroBreak: false, running: false, endAt: null, startedAt: null });
  } else {
    updateTimer({ timerDuration: duration, timerRemaining: duration, duration, remaining: duration, elapsed: 0, running: false, endAt: null, startedAt: null });
  }
}
export function setPomodoroDurations(focusSeconds: number, breakSeconds: number) {
  const focus = Math.min(3599999, Math.max(1, Math.floor(focusSeconds)));
  const pause = Math.min(3599999, Math.max(1, Math.floor(breakSeconds)));
  const duration = state.pomodoroBreak ? pause : focus;
  updateTimer({
    pomodoroFocusDuration: focus, pomodoroBreakDuration: pause,
    pomodoroRemaining: duration, duration, remaining: duration,
    pomodoroBreak: false, running: false, endAt: null, startedAt: null,
  });
}
