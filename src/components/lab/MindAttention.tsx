import { useState } from 'react';
import { CheckCircle2, Pause, Play, Square, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import { LabCard, LabTitle, Segmented } from './LabUI';
import TimerRing, { mmss } from './TimerRing';
import { useExercise } from './useExercise';
import GazeAnchor from './GazeAnchor';
import Breathing from './Breathing';
import { addLabSession, labId, type Technique } from '../../lib/labStore';

export function recordExercise(technique: Technique, label: string, plannedMin: number, actualSec: number, rating?: number) {
  const end = new Date();
  addLabSession({ id: labId(), technique, label, plannedMin, actualSec: Math.round(actualSec), completed: true, rating,
    startedAt: new Date(end.getTime() - actualSec * 1000).toISOString(), endedAt: end.toISOString() });
}

export function Controls({ ex, onStart, startLabel = 'Begin' }: { ex: ReturnType<typeof useExercise>; onStart: () => void; startLabel?: string }) {
  if (!ex.active) return <Button className="rounded-full px-6" onClick={onStart}><Play className="mr-1.5 h-4 w-4" />{startLabel}</Button>;
  return (
    <div className="flex gap-2">
      {ex.paused ? <Button className="rounded-full" onClick={ex.resume}><Play className="mr-1.5 h-4 w-4" />Resume</Button>
        : <Button variant="outline" className="rounded-full" onClick={ex.pause}><Pause className="mr-1.5 h-4 w-4" />Pause</Button>}
      <Button variant="ghost" className="rounded-full" onClick={() => { ex.stop(); toast('Stopped early — not recorded'); }}><Square className="mr-1.5 h-4 w-4" />Stop</Button>
    </div>
  );
}

function Mindfulness() {
  const [min, setMin] = useState(3);
  const ex = useExercise(min * 60, (s) => { recordExercise('meditation', `${min}-min mindfulness`, min, s); toast.success('Practice complete 🌿'); });
  return (
    <LabCard>
      <LabTitle title="Mindfulness" desc="Notice thoughts without judging them, then gently return to your breath." />
      <div className="flex flex-col items-center gap-5">
        <Segmented value={min} disabled={ex.active} onChange={setMin} options={[[1, '1 min'], [3, '3 min'], [5, '5 min']]} />
        <TimerRing progress={ex.elapsed / (min * 60)} size={170} color="hsl(var(--lab-sage))">
          <span className="font-mono text-3xl tabular-nums">{mmss(ex.left * 1000)}</span>
        </TimerRing>
        {ex.active && <p className="max-w-xs text-center text-xs text-muted-foreground">If your mind wanders, that’s normal. Notice it, and come back.</p>}
        <div className="flex gap-2">
          <Controls ex={ex} onStart={ex.start} />
          {ex.active && <Button variant="ghost" className="rounded-full" onClick={() => { const s = ex.stop(); if (s >= 10) { recordExercise('meditation', `${min}-min mindfulness`, min, s); toast.success('Practice saved'); } }}>
            <CheckCircle2 className="mr-1.5 h-4 w-4" />Finish</Button>}
        </div>
      </div>
    </LabCard>
  );
}

function VisualFocus() {
  const [sec, setSec] = useState(60);
  const [rate, setRate] = useState<number | null>(null);
  const ex = useExercise(sec, (s) => setRate(s));
  return (
    <LabCard>
      <LabTitle title="Visual focus" desc="Rest your eyes on the dot. An optional attention exercise." />
      <div className="flex flex-col items-center gap-5">
        <Segmented value={sec} disabled={ex.active} onChange={setSec} options={[[60, '60 s'], [120, '120 s']]} />
        <div className="flex h-44 w-full items-center justify-center rounded-2xl bg-[hsl(var(--lab-bg))]">
          <span className={cn('h-3 w-3 rounded-full', ex.active ? 'bg-foreground' : 'bg-foreground/20')} />
        </div>
        <p className="font-mono text-sm tabular-nums text-muted-foreground">{mmss(ex.left * 1000)}</p>
        {rate !== null ? (
          <div className="text-center">
            <p className="mb-2 text-sm">How focused did you feel?</p>
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-label={`${n}`} onClick={() => { recordExercise('visual', `${sec}s visual focus`, sec / 60, rate, n); setRate(null); toast.success('Saved'); }}>
                  <Star className="h-6 w-6 text-muted-foreground/50 hover:fill-[hsl(var(--lab-lavender))] hover:text-[hsl(var(--lab-lavender))]" />
                </button>
              ))}
            </div>
            <button type="button" className="mt-1 text-xs text-muted-foreground underline" onClick={() => { recordExercise('visual', `${sec}s visual focus`, sec / 60, rate); setRate(null); }}>Skip rating</button>
          </div>
        ) : <Controls ex={ex} onStart={ex.start} />}
      </div>
    </LabCard>
  );
}

export default function MindAttention() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Mindfulness />
      <Breathing />
      <VisualFocus />
      <GazeAnchor />
    </div>
  );
}
