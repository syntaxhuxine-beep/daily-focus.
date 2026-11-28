import { useCallback, useEffect, useRef, useState } from 'react';
import { useTick } from './TimerRing';

/** Timestamp-based exercise timer (accurate across tab switches). */
export function useExercise(durationSec: number, onDone: (actualSec: number) => void) {
  const [t, setT] = useState<{ startedAt: number; pausedAt: number | null; pausedTotal: number } | null>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useTick(!!t && !t.pausedAt, 250);
  const elapsed = t ? Math.max(0, ((t.pausedAt ?? Date.now()) - t.startedAt - t.pausedTotal) / 1000) : 0;
  const finished = !!t && elapsed >= durationSec;

  useEffect(() => {
    if (finished) { setT(null); doneRef.current(durationSec); }
  }, [finished, durationSec]);

  return {
    running: !!t && !t.pausedAt,
    paused: !!t?.pausedAt,
    active: !!t,
    elapsed: Math.min(elapsed, durationSec),
    left: Math.max(0, durationSec - elapsed),
    start: useCallback(() => setT({ startedAt: Date.now(), pausedAt: null, pausedTotal: 0 }), []),
    pause: () => setT((x) => (x && !x.pausedAt ? { ...x, pausedAt: Date.now() } : x)),
    resume: () => setT((x) => (x?.pausedAt ? { ...x, pausedTotal: x.pausedTotal + Date.now() - x.pausedAt, pausedAt: null } : x)),
    stop: () => { const e = elapsed; setT(null); return e; },
  };
}
