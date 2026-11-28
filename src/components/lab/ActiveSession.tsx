import { useEffect, useRef, useState } from 'react';
import { Crosshair, Pause, Play, RotateCcw, SkipForward, Square, X } from 'lucide-react';
import { GazeDot } from './GazeAnchor';
import { recordExercise } from './MindAttention';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import TimerRing, { mmss, useTick } from './TimerRing';
import { useStore } from '../../lib/store';
import { TECH_LABEL, beep, clearTimer, elapsedMs, pauseTimer, resumeTimer, setLab, useLab, type ActiveTimer } from '../../lib/labStore';

/** Move the running session into a pending summary (shown by CompletionDialog). */
export function finishActive(a: ActiveTimer, completed: boolean) {
  const actualSec = Math.round(elapsedMs(a) / 1000);
  setLab((d) => ({
    ...d,
    active: null,
    pending: { id: a.id, technique: a.technique, label: a.label, taskId: a.taskId, plannedMin: a.plannedMin, actualSec, completed,
      startedAt: new Date(a.startedAt).toISOString(), endedAt: new Date().toISOString() },
    blocks: completed && a.blockId ? d.blocks.map((b) => (b.id === a.blockId ? { ...b, done: true } : b)) : d.blocks,
  }));
}

function startBreak(kind: 'short' | 'long', min: number) {
  setLab((d) => ({ ...d, active: { id: crypto.randomUUID(), technique: 'pomodoro', phase: kind, label: kind === 'short' ? 'Short break' : 'Long break', plannedMin: min, startedAt: Date.now(), pausedAt: null, pausedTotal: 0 } }));
}

export default function ActiveSession() {
  const lab = useLab();
  const { data } = useStore();
  const a = lab.active;
  const [confirm, setConfirm] = useState(false);
  const [anchor, setAnchor] = useState(false);
  const reminded = useRef(0);
  useTick(!!a && !a.pausedAt);

  const isBreak = a?.phase === 'short' || a?.phase === 'long';
  const ms = a ? elapsedMs(a) : 0;
  const total = (a?.plannedMin ?? 0) * 60_000;
  const left = total - ms;

  useEffect(() => {
    if (!a || a.pausedAt || left > 0) return;
    if (lab.pomo.sound) beep();
    if (isBreak) { clearTimer(); toast('Break finished — ready when you are.'); return; }
    finishActive(a, true);
  }, [a, left, isBreak, lab.pomo.sound]);

  useEffect(() => {
    if (!a || isBreak || !lab.moveReminder.enabled) return;
    const k = Math.floor(ms / (lab.moveReminder.minutes * 60_000));
    if (k > reminded.current) { reminded.current = k; toast('Time for a short movement break 🚶', { duration: 8000 }); }
  }, [a, ms, isBreak, lab.moveReminder]);
  useEffect(() => { reminded.current = 0; }, [a?.id]);

  if (!a) return null;
  const task = a.taskId ? data.tasks.find((t) => t.id === a.taskId) : undefined;

  return (
    <div className="lab-theme fixed inset-0 z-50 flex flex-col items-center justify-center bg-[hsl(var(--lab-bg))] p-6">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">{isBreak ? 'Break' : TECH_LABEL[a.technique]}</p>
      <h2 className="mt-2 max-w-xl text-center text-2xl font-semibold tracking-tight sm:text-3xl">{a.label}</h2>
      {task?.description && <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">{task.description}</p>}
      {anchor ? (
        <div className="my-10 flex h-[260px] items-center"><GazeDot onReturn={(sec) => { if (sec >= 5) recordExercise('gaze', 'Gaze anchoring', 0.5, sec); setAnchor(false); }} /></div>
      ) : <div className="my-10">
        <TimerRing progress={total ? ms / total : 0} size={260} color={isBreak ? 'hsl(var(--lab-sage))' : undefined}>
          <span className="font-mono text-5xl font-medium tabular-nums">{mmss(left)}</span>
          <span className="mt-1 text-xs text-muted-foreground">{a.pausedAt ? 'Paused' : `of ${a.plannedMin} min`}</span>
        </TimerRing>
      </div>}
      <div className="flex flex-wrap justify-center gap-2">
        {a.pausedAt
          ? <Button onClick={resumeTimer} className="rounded-full px-6"><Play className="mr-1.5 h-4 w-4" />Resume</Button>
          : <Button onClick={pauseTimer} variant="outline" className="rounded-full px-6"><Pause className="mr-1.5 h-4 w-4" />Pause</Button>}
        <Button variant="ghost" className="rounded-full" onClick={() => setLab((d) => (d.active ? { ...d, active: { ...d.active, startedAt: Date.now(), pausedAt: null, pausedTotal: 0 } } : d))}>
          <RotateCcw className="mr-1.5 h-4 w-4" />Reset
        </Button>
        {!isBreak && !anchor && <Button variant="ghost" className="rounded-full" onClick={() => setAnchor(true)}><Crosshair className="mr-1.5 h-4 w-4" />Re-anchor</Button>}
        {isBreak ? (
          <Button variant="ghost" className="rounded-full" onClick={clearTimer}><SkipForward className="mr-1.5 h-4 w-4" />Skip break</Button>
        ) : (
          <Button variant="ghost" className="rounded-full" onClick={() => { pauseTimer(); setConfirm(true); }}><Square className="mr-1.5 h-4 w-4" />End session</Button>
        )}
      </div>
      {!isBreak && <p className="mt-6 text-[11px] text-muted-foreground">Navigation is hidden while you focus. Time keeps counting if you switch tabs or refresh.</p>}

      <AlertDialog open={confirm} onOpenChange={(o) => { setConfirm(o); if (!o) resumeTimer(); }}>
        <AlertDialogContent className="lab-theme">
          <AlertDialogHeader>
            <AlertDialogTitle>End this session?</AlertDialogTitle>
            <AlertDialogDescription>You focused {mmss(ms)} of {a.plannedMin}:00. Did you complete what you set out to do?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>Keep going</AlertDialogCancel>
            <Button variant="outline" onClick={() => { setConfirm(false); finishActive(a, false); }}>Stop — not completed</Button>
            <AlertDialogAction onClick={() => finishActive(a, true)}>Yes, completed</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <button type="button" aria-label="Discard session" title="Discard without saving" onClick={() => { clearTimer(); toast('Session discarded'); }}
        className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
    </div>
  );
}

export { startBreak };
