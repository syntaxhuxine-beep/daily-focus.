import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Crosshair } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { LabCard, LabTitle } from './LabUI';
import { useExercise } from './useExercise';
import { recordExercise } from './MindAttention';

/** Calm dot + "Return to my task" — also used inline on the session screen. */
export function GazeDot({ onReturn, seconds = 20 }: { onReturn: (actualSec: number) => void; seconds?: number }) {
  const [done, setDone] = useState(false);
  const ex = useExercise(seconds, () => setDone(true));
  useEffect(() => { ex.start(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-sm text-muted-foreground">{done ? 'Nicely done. Ready to go back?' : `Look at the dot. Let other thoughts pass. ${Math.ceil(ex.left)}s`}</p>
      <span className="h-4 w-4 rounded-full bg-foreground" />
      <Button className="rounded-full" onClick={() => onReturn(done ? seconds : ex.stop())}><ArrowLeft className="mr-1.5 h-4 w-4" />Return to my task</Button>
    </div>
  );
}

export default function GazeAnchor() {
  const [on, setOn] = useState(false);
  const nav = useNavigate();
  const back = (s: number) => {
    if (s >= 5) recordExercise('gaze', 'Gaze anchoring', 0.5, s);
    setOn(false);
    nav('/tasks');
  };
  return (
    <LabCard>
      <LabTitle title="Gaze anchoring" desc="Distracted? Spend 20 seconds on one point, then go back." />
      <div className="flex min-h-[260px] items-center justify-center rounded-2xl bg-[hsl(var(--lab-bg))]">
        {on ? <GazeDot onReturn={back} /> : (
          <Button variant="outline" className="rounded-full" onClick={() => setOn(true)}><Crosshair className="mr-1.5 h-4 w-4" />Re-anchor now</Button>
        )}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">During a focus session, tap “Re-anchor” on the timer screen to return to the same timer.</p>
    </LabCard>
  );
}
