import { useState } from 'react';
import { LabCard, LabTitle, Segmented } from './LabUI';
import { mmss } from './TimerRing';
import { useExercise } from './useExercise';
import { Controls, recordExercise } from './MindAttention';
import { toast } from 'sonner';

const PACES: Record<string, { label: string; inhale: number; hold: number; exhale: number }> = {
  calm: { label: 'Calm 4·6', inhale: 4, hold: 0, exhale: 6 },
  box: { label: 'Box 4·4·4', inhale: 4, hold: 4, exhale: 4 },
  slow: { label: 'Slow 5·7', inhale: 5, hold: 0, exhale: 7 },
};

export default function Breathing() {
  const [min, setMin] = useState(1);
  const [pace, setPace] = useState('calm');
  const p = PACES[pace];
  const ex = useExercise(min * 60, (s) => { recordExercise('breathing', `${min}-min breathing`, min, s); toast.success('Breathing complete'); });
  const cycle = p.inhale + p.hold + p.exhale;
  const t = ex.elapsed % cycle;
  const phase = !ex.active ? 'idle' : t < p.inhale ? 'in' : t < p.inhale + p.hold ? 'hold' : 'out';
  const text = { idle: 'Ready', in: 'Breathe in', hold: 'Hold gently', out: 'Breathe out' }[phase];
  const scale = phase === 'in' || phase === 'hold' ? 1 : 0.55;
  const dur = phase === 'in' ? p.inhale : phase === 'out' ? p.exhale : 0.3;

  return (
    <LabCard>
      <LabTitle title="Deep breathing" desc="Follow the circle. Breathe naturally — never force a hold." />
      <div className="flex flex-col items-center gap-5">
        <div className="flex flex-wrap justify-center gap-2">
          <Segmented value={min} disabled={ex.active} onChange={setMin} options={[[1, '1 min'], [3, '3 min'], [5, '5 min']]} />
          <Segmented value={pace} disabled={ex.active} onChange={setPace} options={Object.entries(PACES).map(([k, v]) => [k, v.label] as [string, string])} />
        </div>
        <div className="relative flex h-[170px] w-[170px] items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-[hsl(var(--lab-blue)/0.12)]" />
          <span className="absolute inset-0 rounded-full bg-[hsl(var(--lab-blue)/0.35)]"
            style={{ transform: `scale(${ex.paused ? 0.75 : scale})`, transition: `transform ${dur}s ease-in-out` }} />
          <span className="relative text-sm font-medium">{ex.paused ? 'Paused' : text}</span>
        </div>
        <p className="font-mono text-sm tabular-nums text-muted-foreground">{mmss(ex.left * 1000)}</p>
        <Controls ex={ex} onStart={ex.start} />
      </div>
    </LabCard>
  );
}
