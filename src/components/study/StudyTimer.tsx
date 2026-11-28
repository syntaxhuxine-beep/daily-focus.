import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Square } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { toast } from 'sonner';
import type { StudyDay } from '../../lib/studyStore';

type Props = { day: StudyDay; update: (fn: (d: StudyDay) => StudyDay) => void };
const KEY = 'daily-focus:study-timer';
const PRESETS = [25, 45, 60];

type T = { target: number; startedAt: number | null; elapsed: number };
const load = (): T => { try { return JSON.parse(localStorage.getItem(KEY)!) ?? { target: 25, startedAt: null, elapsed: 0 }; } catch { return { target: 25, startedAt: null, elapsed: 0 }; } };

/** Pomodoro-style study timer; finished minutes are logged to the selected day. */
export default function StudyTimer({ day, update }: Props) {
  const [t, setT] = useState<T>(load);
  const [, tick] = useState(0);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(t)); }, [t]);
  useEffect(() => { if (!t.startedAt) return; const i = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(i); }, [t.startedAt]);

  const ms = t.elapsed + (t.startedAt ? Date.now() - t.startedAt : 0);
  const left = Math.max(t.target * 60_000 - ms, 0);
  const log = () => {
    const mins = Math.round(ms / 60_000);
    if (mins > 0) { update((d) => ({ ...d, studyMinutes: d.studyMinutes + mins })); toast.success(`Logged ${mins} min of study`); }
    setT({ target: t.target, startedAt: null, elapsed: 0 });
  };
  useEffect(() => { if (t.startedAt && left === 0) log(); });

  const mm = String(Math.floor(left / 60_000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, '0');
  const progress = (ms / (t.target * 60_000)) * 100;

  return (
    <div className="rounded-md border border-foreground/10 bg-card/80 p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="font-script text-2xl leading-none">study session</p>
        <span className="text-[11px] font-semibold text-muted-foreground">Today: {day.studyMinutes} min</span>
      </div>
      <div className="my-2 text-center font-mono text-4xl font-semibold tabular-nums">{mm}:{ss}</div>
      <div className="h-1 rounded bg-muted"><div className="h-full rounded bg-primary transition-all" style={{ width: `${Math.min(progress, 100)}%` }} /></div>
      <div className="mt-3 flex items-center justify-center gap-1.5">
        {PRESETS.map((p) => (
          <Button key={p} size="sm" variant={t.target === p ? 'default' : 'outline'} className="h-7 px-2 text-xs" disabled={ms > 0} onClick={() => setT({ ...t, target: p })}>{p}m</Button>
        ))}
      </div>
      <div className="mt-2 flex justify-center gap-2">
        {t.startedAt ? (
          <Button size="sm" variant="outline" onClick={() => setT({ ...t, startedAt: null, elapsed: ms })}><Pause className="mr-1 h-3.5 w-3.5" />Pause</Button>
        ) : (
          <Button size="sm" onClick={() => setT({ ...t, startedAt: Date.now() })}><Play className="mr-1 h-3.5 w-3.5" />{ms ? 'Resume' : 'Start'}</Button>
        )}
        <Button size="sm" variant="outline" disabled={!ms} onClick={log}><Square className="mr-1 h-3.5 w-3.5" />Finish & log</Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" disabled={!ms} aria-label="Reset" onClick={() => setT({ target: t.target, startedAt: null, elapsed: 0 })}><RotateCcw className="h-3.5 w-3.5" /></Button>
      </div>
    </div>
  );
}
