import { useMemo, useState } from 'react';
import { addMonths, format, isSameMonth, startOfMonth, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Repeat } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import EmptyState from '../components/dashboard/EmptyState';
import HabitGrid from '../components/habits/HabitGrid';
import HabitDialog from '../components/habits/HabitDialog';
import HabitOverview from '../components/habits/HabitOverview';
import { useNow } from '../components/layout/LiveClock';
import { useStore, type Habit } from '../lib/store';
import { monthStats } from '../lib/habitStats';

export default function HabitTracker() {
  const now = useNow(60_000);
  const { data } = useStore();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [dialog, setDialog] = useState<{ open: boolean; habit: Habit | null }>({ open: false, habit: null });
  const stats = useMemo(() => monthStats(data, month, now), [data, month, now]);
  const isCurrent = isSameMonth(month, now);
  const openNew = () => setDialog({ open: true, habit: null });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Habit Tracker</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{format(month, 'MMMM yyyy')}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border bg-card">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setMonth((m) => subMonths(m, 1))} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" className="h-9 px-3" disabled={isCurrent} onClick={() => setMonth(startOfMonth(new Date()))}>Today</Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month"><ChevronRight className="h-4 w-4" /></Button>
          </div>
          <Button className="h-9" onClick={openNew}><Plus className="mr-1.5 h-4 w-4" />New habit</Button>
        </div>
      </div>

      {data.habits.length === 0 ? (
        <div className="flex min-h-[320px] flex-col rounded-xl border bg-card p-6">
          <EmptyState icon={Repeat} title="Start your first habit" text="Add a habit, then tick its box each day in the monthly grid to build a streak." />
          <Button className="mx-auto mt-4" onClick={openNew}><Plus className="mr-1.5 h-4 w-4" />New habit</Button>
        </div>
      ) : (
        <>
          <HabitOverview stats={stats} month={month} />
          <HabitGrid stats={stats} onEdit={(habit) => setDialog({ open: true, habit })} />
        </>
      )}

      <HabitDialog open={dialog.open} habit={dialog.habit} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} />
    </div>
  );
}
