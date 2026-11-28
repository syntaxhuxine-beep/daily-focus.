import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Trophy } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Check, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { dayKey } from '../../lib/store';
import { CHALLENGE_DAYS, MAX_MISS, challengeComplete, challengeDays, daysDone, missRuns, type Goal } from '../../lib/goalStore';

type Props = { goal: Goal; update: (p: Partial<Goal>) => void };

/** 30-day challenge: past unchecked days show as missed and can be made up later. */
export default function DayTracker({ goal, update }: Props) {
  const today = dayKey();
  const days = challengeDays(goal);
  const marks = goal.days ?? {};
  const missed = days.filter((d) => d < today && !marks[d]).length;
  const done = daysDone(goal);
  const runs = missRuns(goal, today);
  const complete = challengeComplete(goal);

  // Missing 3 days in a row restarts the challenge from zero.
  useEffect(() => {
    if (complete || runs.max < MAX_MISS) return;
    update({ startDate: today, days: {}, resets: (goal.resets ?? 0) + 1, bestRun: Math.max(goal.bestRun ?? 0, done), rewardClaimed: false });
    toast.error(`Missed ${MAX_MISS} days in a row — "${goal.title}" restarted from Day 1. You've got this!`);
  }, [runs.max, complete]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (d: string) => {
    const next = { ...marks };
    if (next[d]) delete next[d];
    else {
      next[d] = d < today ? 'madeUp' : 'done';
      if (d < today) toast.success('Missed day made up — nice recovery! 💪');
    }
    update({ days: next });
  };

  return (
    <div>
      {complete ? (
        <div className="mt-2 flex items-center gap-2 rounded-md bg-chart-1/15 px-3 py-2 text-xs font-medium"><Trophy className="h-4 w-4 text-chart-1" />30 days complete — claim your reward!</div>
      ) : runs.trailing >= MAX_MISS - 1 ? (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          <AlertTriangle className="h-4 w-4" />{runs.trailing} days missed in a row. Do today or make one up — one more miss restarts from zero.
        </motion.div>
      ) : (
        <p className="mt-2 text-[11px] text-muted-foreground">Stay consistent for 30 days. You can make up missed days, but {MAX_MISS} misses in a row restarts the challenge.</p>
      )}
      <div className="mt-2 grid grid-cols-10 gap-1">
        {days.map((d, i) => {
          const m = marks[d];
          const future = d > today;
          const isMissed = !m && d < today;
          return (
            <motion.button key={d} type="button" disabled={future} onClick={() => toggle(d)} whileTap={{ scale: 0.85 }}
              title={`Day ${i + 1} · ${format(parseISO(d), 'EEE d MMM')}${isMissed ? ' · missed (tap to make up)' : m === 'madeUp' ? ' · made up' : ''}`}
              className={cn('relative flex aspect-square items-center justify-center rounded-md border text-[10px] font-semibold tabular-nums transition-colors',
                m === 'done' && 'border-chart-1 bg-chart-1 text-white',
                m === 'madeUp' && 'border-chart-2 bg-chart-2 text-white',
                isMissed && 'border-destructive/40 bg-destructive/10 text-destructive',
                !m && !isMissed && 'border-foreground/20 text-muted-foreground',
                d === today && 'ring-2 ring-primary ring-offset-1',
                future && 'cursor-not-allowed opacity-40')}>
              {m ? (
                <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                  {m === 'done' ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <RotateCcw className="h-3 w-3" strokeWidth={3} />}
                </motion.span>
              ) : isMissed ? <X className="h-3 w-3" /> : i + 1}
            </motion.button>
          );
        })}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full rounded-full bg-chart-1" animate={{ width: `${(done / CHALLENGE_DAYS) * 100}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span><b className="text-foreground">{done}</b>/{CHALLENGE_DAYS} days</span>
        {(goal.resets ?? 0) > 0 && <span>Restarts: {goal.resets} · Best: {goal.bestRun ?? 0}d</span>}
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-chart-1" />Done</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-chart-2" />Made up</span>
        <span className={cn('flex items-center gap-1', missed && 'font-semibold text-destructive')}><span className="h-2 w-2 rounded-sm bg-destructive/40" />Missed {missed}</span>
      </div>
    </div>
  );
}
