import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import { ProductivityChart, CategoryBreakdown } from './InsightsCharts';
import TaskTable from './TaskTable';
import DashCard from '../dashboard/DashCard';
import { useStore } from '../../lib/store';
import { rangeStats, type Range } from '../../lib/taskInsights';
import { fmtDuration, streakInfo } from '../../lib/taskUtils';

const RANGES: [Range, string][] = [['day', 'Daily'], ['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Annual']];

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="min-w-0 bg-card px-4 py-3">
      <p className="truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-lg font-bold tabular-nums">{value}</p>
      <p className="truncate text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

export default function Insights({ now, onOpenDay }: { now: Date; onOpenDay: (k: string) => void }) {
  const { data } = useStore();
  const [range, setRange] = useState<Range>('week');
  const [offset, setOffset] = useState(0);
  const s = useMemo(() => rangeStats(data, range, offset, now), [data, range, offset, now]);
  const streak = useMemo(() => streakInfo(data, now), [data, now]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border bg-card p-0.5">
          {RANGES.map(([r, l]) => (
            <button key={r} type="button" onClick={() => { setRange(r); setOffset(0); }}
              className={cn('h-8 rounded-md px-3 text-sm font-medium transition-colors', range === r ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {l}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Previous period" onClick={() => setOffset((o) => o - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="min-w-[150px] text-center text-sm font-medium">{s.bounds.label}</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Next period" onClick={() => setOffset((o) => o + 1)}><ChevronRight className="h-4 w-4" /></Button>
          {offset !== 0 && <Button variant="outline" size="sm" className="h-8" onClick={() => setOffset(0)}>Current</Button>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-sm md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Completion" value={`${s.pct}%`} sub={`${s.done} of ${s.total} tasks`} />
        <Stat label="Completed / left" value={`${s.done} / ${s.remaining}`} sub="Done vs remaining" />
        <Stat label="Planned time" value={fmtDuration(s.plannedMin)} sub="Scheduled on tasks" />
        <Stat label="Actual time" value={fmtDuration(s.workedMin)} sub={`${fmtDuration(s.taskMin)} tasks · ${fmtDuration(s.focusMin)} focus`} />
        <Stat label="Streak" value={`${streak.current}d`} sub={`Best ${streak.best} days`} />
        <Stat label="Target days" value={`${s.targetDays} / ${s.trackedDays}`} sub="Daily target reached" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><ProductivityChart stats={s} onOpenDay={onOpenDay} /></div>
        <div className="grid gap-4">
          <CategoryBreakdown stats={s} />
          <DashCard title="Activity">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[['Tasks started', s.started], ['Work sessions', s.sessionCount], ['Avg session', fmtDuration(s.avgSession)], ['Completed', s.done]].map(([k, v]) => (
                <div key={k as string}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>
              ))}
            </dl>
          </DashCard>
        </div>
      </div>

      <TaskTable tasks={s.tasks} onOpenDay={onOpenDay} />
    </div>
  );
}
