import { CheckCircle2 } from 'lucide-react';
import { Progress } from '@project/components/ui/progress';
import { cn } from '@project/components/lib/utils';
import { useStore } from '../../lib/store';
import { buildIndex, dayMetrics, fmtDuration, targetProgress } from '../../lib/taskUtils';

function Cell({ label, value, sub, className }: { label: string; value: React.ReactNode; sub?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0 px-4 py-3', className)}>
      <p className="truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-lg font-bold tabular-nums">{value}</p>
      {sub && <div className="mt-1 truncate text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function DayStatsStrip({ date, now }: { date: string; now: Date }) {
  const { data } = useStore();
  const m = dayMetrics(buildIndex(data), date, now.getTime());
  const target = targetProgress(m, data.dailyTarget);
  const diff = m.taskMin - m.plannedMin;

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-sm sm:grid-cols-4 [&>*]:bg-card">
      <Cell label="Completed" value={`${m.done} / ${m.total}`} sub={<Progress value={m.pct} className="h-1" />} />
      <Cell label="Planned" value={fmtDuration(m.plannedMin)} sub={`${m.total - m.done} remaining`} />
      <Cell label="Actual work" value={fmtDuration(m.workedMin)}
        sub={m.plannedMin ? `${diff >= 0 ? '+' : '−'}${fmtDuration(Math.abs(diff))} vs plan` : 'Tasks + focus timer'} />
      <Cell label="Daily target" value={target.met ? <span className="flex items-center gap-1 text-primary"><CheckCircle2 className="h-4 w-4" />Reached</span> : `${target.pct}%`}
        sub={<Progress value={target.pct} className="h-1" />} />
    </div>
  );
}
