import { useState } from 'react';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { CalendarClock, CheckCircle2, ChevronDown, Flame, Gift, Lock, RotateCcw, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { Band, Lines } from './Planner';
import GoalMindset from './GoalMindset';
import DayTracker from './DayTracker';
import CheckList from '../study/CheckList';
import { dayKey, useStore } from '../../lib/store';
import { streaks } from '../../lib/habitStats';
import { challengeComplete, goalPct, type Goal } from '../../lib/goalStore';

type Props = { goal: Goal; update: (p: Partial<Goal>) => void; remove: () => void };

function LinkedHabits({ goal, update }: Omit<Props, 'remove'>) {
  const { data } = useStore();
  const today = dayKey();
  const linked = data.habits.filter((h) => goal.habitIds.includes(h.id));
  const free = data.habits.filter((h) => !goal.habitIds.includes(h.id));
  return (
    <div className="space-y-1">
      {linked.map((h) => {
        const dates = new Set(data.habitLogs.filter((l) => l.habitId === h.id).map((l) => l.date));
        const done = dates.has(today);
        return (
          <div key={h.id} className="flex h-8 items-center gap-2 border-b border-foreground/20 px-1 text-sm">
            <span className={cn('h-2 w-2 rounded-full', done ? 'bg-chart-1' : 'bg-muted-foreground/30')} title={done ? 'Done today' : 'Not done today'} />
            <span className="flex-1 truncate">{h.name}</span>
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground"><Flame className="h-3 w-3" />{streaks(dates, new Date()).current}d</span>
            <button type="button" aria-label="Unlink" onClick={() => update({ habitIds: goal.habitIds.filter((x) => x !== h.id) })}><X className="h-3.5 w-3.5 text-muted-foreground" /></button>
          </div>
        );
      })}
      {free.length > 0 && (
        <Select value="" onValueChange={(v) => update({ habitIds: [...goal.habitIds, v] })}>
          <SelectTrigger className="h-8 border-dashed text-xs"><SelectValue placeholder="+ Link a habit from Habit Tracker" /></SelectTrigger>
          <SelectContent>{free.map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}</SelectContent>
        </Select>
      )}
      <Lines values={goal.habitsText} onChange={(habitsText) => update({ habitsText })} placeholder="Or write a habit…" min={linked.length ? 1 : 3} />
    </div>
  );
}

export default function GoalCard({ goal, update, remove }: Props) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const pct = goalPct(goal);
  const left = goal.deadline ? differenceInCalendarDays(parseISO(goal.deadline), new Date()) : null;
  const complete = (done: boolean) => {
    update({ status: done ? 'done' : 'active', completedAt: done ? new Date().toISOString() : undefined });
    if (done) toast.success(`Goal achieved! ${goal.reward ? `Enjoy your reward: ${goal.reward}` : '🎉'}`);
  };

  return (
    <article className={cn('rounded-xl border bg-card p-5 shadow-sm', goal.status === 'done' && 'opacity-80')}>
      <div className="flex items-start gap-2 border-b-2 border-foreground/30 pb-1">
        <span className="pt-1 text-sm font-extrabold tracking-[0.2em]">GOAL &gt;&gt;&gt;</span>
        <input value={goal.title} onChange={(e) => update({ title: e.target.value })} maxLength={100} aria-label="Goal"
          className={cn('min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none', goal.status === 'done' && 'line-through')} />
        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={goal.status === 'done' ? 'Reopen' : 'Mark achieved'} onClick={() => complete(goal.status !== 'done')}>
          {goal.status === 'done' ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Delete" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /></Button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        {goal.category && <span className="rounded-full bg-muted px-2 py-0.5 font-medium">{goal.category}</span>}
        <label className="flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />
          <input type="date" value={goal.deadline ?? ''} onChange={(e) => update({ deadline: e.target.value || undefined })} className="bg-transparent outline-none" aria-label="Deadline" />
        </label>
        {left !== null && goal.status === 'active' && (
          <span className={cn('font-semibold', left < 0 ? 'text-destructive' : left <= 7 ? 'text-chart-2' : '')}>
            {left < 0 ? `${-left} days overdue` : left === 0 ? 'Due today' : `${left} days left`}
          </span>
        )}
        {goal.deadline && <span className="hidden sm:inline">· {format(parseISO(goal.deadline), 'd MMM yyyy')}</span>}
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div><Band tone="mint">Motivation for this goal</Band><Lines values={goal.motivation} onChange={(motivation) => update({ motivation })} placeholder="Why does this matter to you?" /></div>
        <div><Band tone="pink">Habits to get you there</Band><LinkedHabits goal={goal} update={update} /></div>
        <div className="md:col-span-2">
          <Band tone="sand">30-day progress · {pct}%{goal.milestones.length ? ' (from milestones)' : ''}</Band>
          <DayTracker goal={goal} update={update} />
        </div>
        <div className="md:col-span-2">
          <Band tone="navy">Reward</Band>
          <div className="mt-1 flex items-center gap-2">
            <input value={goal.reward} onChange={(e) => update({ reward: e.target.value })} placeholder="Your reward for 30 consistent days…" maxLength={80}
              className="h-8 min-w-0 flex-1 border-b border-foreground/20 bg-transparent px-1 text-sm outline-none" />
            <Button size="sm" variant={goal.rewardClaimed ? 'secondary' : 'default'} className="h-8 shrink-0 text-xs" disabled={!challengeComplete(goal) || !goal.reward.trim()}
              onClick={() => { update({ rewardClaimed: !goal.rewardClaimed }); !goal.rewardClaimed && toast.success('Reward unlocked — you earned it! 🎁'); }}>
              {!challengeComplete(goal) ? <><Lock className="mr-1 h-3 w-3" />Locked</> : <><Gift className="mr-1 h-3 w-3" />{goal.rewardClaimed ? 'Claimed' : 'Claim'}</>}
            </Button>
          </div>
        </div>
      </div>

      <button type="button" onClick={() => setOpen((o) => !o)} className="mt-5 flex w-full items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-sm font-medium">
        Milestones & mindset plan
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {goal.milestones.length > 0 && `${goal.milestones.filter((m) => m.done).length}/${goal.milestones.length} milestones`}
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </span>
      </button>
      {open && (
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Milestones (small steps)</h4>
            <CheckList items={goal.milestones} onChange={(milestones) => update({ milestones })} placeholder="Add a milestone" />
          </div>
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Achieving goals with NLP</h4>
            <GoalMindset goal={goal} update={update} />
          </div>
        </div>
      )}

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete this goal?</AlertDialogTitle><AlertDialogDescription>“{goal.title}” and its plan will be removed permanently.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
