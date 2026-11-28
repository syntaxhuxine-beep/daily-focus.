import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlarmClock, ArrowLeft, Expand, Minimize2, Pause, Play, RotateCcw, Settings2, Volume2, VolumeX, ListTodo, Waves, X } from 'lucide-react';
import { useLab } from '../lib/labStore';
import { chooseTimerMode, resetTimer, setPomodoroDurations, setTimerDuration, updateTimer, useTimerState, type TimerMode } from '../lib/timerStore';

const MODES: { id: TimerMode; label: string }[] = [
  { id: 'timer', label: 'Timer' }, { id: 'clock', label: 'Clock' },
  { id: 'pomodoro', label: 'Pomodoro' }, { id: 'stopwatch', label: 'Stopwatch' },
];
const pad = (n: number) => String(n).padStart(2, '0');
function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${pad(Math.floor(safe / 3600))}:${pad(Math.floor((safe % 3600) / 60))}:${pad(safe % 60)}`;
}
function clockTime(zone: string) {
  const isIndia = zone === 'Asia/Kolkata';
  return new Intl.DateTimeFormat(isIndia ? 'en-IN' : 'en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: isIndia }).format(new Date());
}

export default function FocusTimer() {
  const lab = useLab();
  const timer = useTimerState();
  const [clock, setClock] = useState(new Date());
  const [mini, setMini] = useState(false);
  const [focus, setFocus] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hours, setHours] = useState(String(Math.floor(timer.duration / 3600)));
  const [minutes, setMinutes] = useState(String(Math.floor((timer.duration % 3600) / 60)));
  const [seconds, setSeconds] = useState(String(timer.duration % 60));
  const [clockZone, setClockZone] = useState<'Asia/Kolkata' | 'UTC'>('Asia/Kolkata');
  const [pomFocusMin, setPomFocusMin] = useState(String(Math.floor(timer.pomodoroFocusDuration / 60)));
  const [pomBreakMin, setPomBreakMin] = useState(String(Math.floor(timer.pomodoroBreakDuration / 60)));

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setHours(String(Math.floor(timer.duration / 3600)));
    setMinutes(String(Math.floor((timer.duration % 3600) / 60)));
    setSeconds(String(timer.duration % 60));
  }, [timer.duration]);

  const todayMinutes = useMemo(() => {
    const today = new Date().toDateString();
    return Math.round(lab.sessions.filter((s) => new Date(s.endedAt).toDateString() === today).reduce((sum, s) => sum + s.actualSec, 0) / 60);
  }, [lab.sessions]);

  const applyDuration = () => {
    const h = Number(hours), m = Number(minutes), s = Number(seconds);
    if (![h, m, s].every(Number.isInteger) || h < 0 || h > 999 || m < 0 || m > 59 || s < 0 || s > 59 || h * 3600 + m * 60 + s < 1) return;
    setTimerDuration(h, m, s);
    setShowSettings(false);
  };
  const applyPomodoro = () => {
    const focusMinutes = Number(pomFocusMin), breakMinutes = Number(pomBreakMin);
    if (!Number.isInteger(focusMinutes) || !Number.isInteger(breakMinutes) || focusMinutes < 1 || focusMinutes > 59999 || breakMinutes < 1 || breakMinutes > 59999) return;
    setPomodoroDurations(focusMinutes * 60, breakMinutes * 60);
    setShowSettings(false);
  };
  const display = timer.mode === 'clock'
    ? clockTime(clockZone)
    : timer.mode === 'stopwatch' ? formatTime(timer.elapsed) : formatTime(timer.remaining);

  if (mini) return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-card-foreground shadow-lg">
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      <span className="font-mono text-lg tabular-nums">{display}</span>
      {timer.mode !== 'clock' && <button aria-label={timer.running ? 'Pause timer' : 'Start timer'} onClick={() => updateTimer({ running: !timer.running })} className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{timer.running ? 'Pause' : 'Start'}</button>}
      <button aria-label="Show full timer" onClick={() => setMini(false)} className="rounded-full p-1.5 text-muted-foreground hover:bg-muted"><Expand size={15} /></button>
    </div>
  );

  return (
    <div className={`focus-timer-page relative -m-4 min-h-[calc(100vh-4rem)] overflow-hidden bg-background text-foreground sm:-m-6 lg:-m-8 ${focus ? 'fixed inset-0 z-[60] m-0 min-h-screen' : ''}`}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="timer-glow absolute left-1/2 top-[38%] h-[28rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.07] blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--foreground)/0.035),transparent_58%)]" />
      </div>
      <div className="relative z-10 flex min-h-[calc(100vh-4rem)] flex-col px-4 pb-7 pt-5 sm:px-8 sm:pt-7">
        <header className="flex items-center justify-between gap-3">
          <Link to="/" className="group inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground">
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" /> Daily Focus
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={() => { window.dispatchEvent(new Event('daily-focus:show-mini')); }} className="timer-chip"><Minimize2 size={15} /> Mini timer</button>
            <button onClick={() => setFocus(!focus)} className="timer-chip"><Expand size={15} /> {focus ? 'Exit focus' : 'Focus view'}</button>
          </div>
        </header>

        <div className="mt-8 flex flex-col items-center gap-2">
          <nav aria-label="Timer modes" className="timer-modebar">
            {MODES.map((item) => <button key={item.id} onClick={() => chooseTimerMode(item.id)} className={`timer-mode ${timer.mode === item.id ? 'timer-mode-active' : ''}`}>{item.label}</button>)}
          </nav>
          <p className="text-center text-[11px] text-muted-foreground/75">Switching timer modes preserves the current session. Use Reset whenever you want to start that timer over.</p>
        </div>

        <main className="flex flex-1 flex-col items-center justify-center py-14 text-center">
          <AnimatePresence mode="wait">
            <motion.div key={timer.mode + (timer.mode === 'pomodoro' && timer.pomodoroBreak ? '-break' : '')} initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }} transition={{ duration: 0.28, ease: 'easeOut' }} className="w-full">
              {timer.mode === 'clock' && <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">{clock.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>}
              {timer.mode === 'pomodoro' && <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">{timer.pomodoroBreak ? 'Take a breather' : 'Stay with one thing'}</p>}
              {timer.mode === 'timer' && <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">Make time for what matters</p>}
              {timer.mode === 'stopwatch' && <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">Measure your flow</p>}
              {timer.mode === 'timer' ? <button type="button" title="Click to edit hours, minutes and seconds" onClick={() => setShowSettings(true)} className="timer-digits select-none bg-transparent" style={{ cursor: 'pointer' }}>{display}</button> : <div className="timer-digits select-none">{display}</div>}
              {timer.mode === 'clock' ? (
                <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-border bg-card/70 p-1">
                  <button onClick={() => setClockZone('Asia/Kolkata')} className={`rounded-full px-4 py-2 text-xs transition ${clockZone === 'Asia/Kolkata' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>IST · India</button>
                  <button onClick={() => setClockZone('UTC')} className={`rounded-full px-4 py-2 text-xs transition ${clockZone === 'UTC' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>International · UTC</button>
                </div>
              ) : (
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-2 text-xs font-medium text-muted-foreground">
                  <span className={`h-2 w-2 rounded-full ${timer.running ? 'animate-pulse bg-emerald-500' : 'bg-muted-foreground/40'}`} />
                  {timer.running ? 'In progress' : timer.mode === 'stopwatch' && timer.elapsed > 0 ? 'Paused' : timer.mode === 'pomodoro' && timer.pomodoroBreak ? 'Break ready' : 'Ready when you are'}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {timer.mode !== 'clock' && (
            <div className="mt-11 flex w-full max-w-[26rem] items-center justify-center gap-3">
              <button onClick={() => updateTimer({ running: !timer.running })} className="timer-primary-button">
                {timer.running ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                {timer.running ? 'Pause' : timer.mode === 'stopwatch' && timer.elapsed > 0 ? 'Resume' : 'Start'}
              </button>
              <button onClick={resetTimer} className="timer-secondary-button"><RotateCcw size={18} /> Reset</button>
              {(timer.mode === 'timer' || timer.mode === 'pomodoro') && <button aria-label={timer.mode === 'pomodoro' ? 'Edit Pomodoro durations' : 'Edit timer duration'} onClick={() => setShowSettings(!showSettings)} className="timer-icon-button"><Settings2 size={18} /></button>}
            </div>
          )}

          <AnimatePresence>
            {showSettings && (timer.mode === 'timer' || timer.mode === 'pomodoro') && (
              <motion.div initial={{ opacity: 0, y: 8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5 }} className="mt-5 w-full max-w-md rounded-2xl border border-border bg-card p-4 text-left shadow-lg">
                <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">{timer.mode === 'pomodoro' ? 'Pomodoro durations' : 'Set timer duration'}</p><button aria-label="Close settings" onClick={() => setShowSettings(false)} className="rounded-full p-1 text-muted-foreground hover:bg-muted"><X size={15} /></button></div>
                {timer.mode === 'pomodoro' ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="space-y-1.5"><span className="block text-xs text-muted-foreground">Focus minutes</span><input type="number" min="1" max="59999" value={pomFocusMin} onChange={(e) => setPomFocusMin(e.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-3 text-center font-mono text-lg tabular-nums outline-none focus:border-primary" /></label>
                      <label className="space-y-1.5"><span className="block text-xs text-muted-foreground">Break minutes</span><input type="number" min="1" max="59999" value={pomBreakMin} onChange={(e) => setPomBreakMin(e.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-3 text-center font-mono text-lg tabular-nums outline-none focus:border-primary" /></label>
                    </div>
                    <p className="mt-2 text-[11px] text-muted-foreground">Pomodoro has its own focus and break durations, independent from Timer.</p>
                    <button onClick={applyPomodoro} className="mt-4 w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90">Apply Pomodoro durations</button>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-3">
                      {[['Hours', hours, setHours], ['Minutes', minutes, setMinutes], ['Seconds', seconds, setSeconds]].map(([label, value, setter]) => (
                        <label key={label as string} className="space-y-1.5"><span className="block text-xs text-muted-foreground">{label as string}</span><input type="number" min="0" max={label === 'Hours' ? 999 : 59} value={value as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-3 text-center font-mono text-lg tabular-nums outline-none transition focus:border-primary" /></label>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-muted-foreground">Set hours, minutes and seconds separately. Minutes and seconds must be 0–59.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {[5, 10, 15, 25, 45, 60].map((mins) => <button key={mins} onClick={() => { setHours('0'); setMinutes(String(mins)); setSeconds('0'); }} className="timer-preset">{mins} min</button>)}
                    </div>
                    <button onClick={applyDuration} className="mt-4 w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90">Apply duration</button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          {timer.mode === 'pomodoro' && <p className="mt-6 text-xs text-muted-foreground">{Math.floor(timer.pomodoroFocusDuration / 60)}-minute focus · {Math.floor(timer.pomodoroBreakDuration / 60)}-minute break <button onClick={() => setShowSettings(true)} className="ml-1 underline underline-offset-4">Customize</button></p>}
          {timer.mode === 'timer' && <button onClick={() => setShowSettings(!showSettings)} className="mt-4 text-xs text-muted-foreground underline-offset-4 hover:underline">{formatTime(timer.timerDuration)} total · Edit duration</button>}
        </main>

        <footer className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-border bg-card/60 p-1.5 backdrop-blur-xl">
          <Link to="/tasks" className="timer-footer-item"><ListTodo size={17} /> <span>Tasks</span></Link>
          <span className="mx-1 h-5 w-px bg-border" />
          <button onClick={() => updateTimer({ sound: !timer.sound })} className="timer-footer-item">{timer.sound ? <Volume2 size={17} /> : <VolumeX size={17} />}<span className="hidden sm:inline">{timer.sound ? 'Sound on' : 'Sound off'}</span></button>
          <button onClick={() => {}} className="timer-footer-item"><Waves size={17} /><span className="hidden sm:inline">Ambience</span></button>
          <span className="mx-1 h-5 w-px bg-border" />
          <Link to="/study" className="timer-footer-item"><AlarmClock size={17} /><span>Study Planner</span></Link>
          <div className="mx-2 hidden items-center gap-2 border-l border-border pl-3 text-right sm:flex"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Focused today</span><span className="text-xs font-semibold tabular-nums">{todayMinutes}m</span></div>
        </footer>
        <p className="mt-4 text-center text-[10px] tracking-wide text-muted-foreground/60">A little progress, consistently.</p>
      </div>
    </div>
  );
}
