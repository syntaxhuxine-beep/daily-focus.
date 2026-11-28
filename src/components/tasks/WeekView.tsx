import { useEffect } from 'react';
import { addDays, addWeeks, format, isSameWeek, parseISO, startOfWeek, subWeeks } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import { dayKey, useStore } from '../../lib/store';
import { buildIndex, dayMetrics, fmtDuration, sortTasks, taskState } from '../../lib/taskUtils';

const DOT = { done: 'bg-primary', running: 'bg-chart-2', paused: 'bg-chart-5', todo: 'border border-muted-foreground/50' };

type Props = { anchor: string; onAnchor: (k: string) => void; onOpenDay: (k: string) => void; now: Date };

export default function WeekView({ anchor, onAnchor, onOpenDay, now }: Props) {
  const { data, ensureOccurrences } = useStore();
  const start = startOfWeek(parseISO(anchor), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const keys = days.map((d) => dayKey(d));
  const idx = buildIndex(data);
  const today = dayKey(now);

  useEffect(() => {
    ensureOccurrences(keys);
  }, [keys.join(), data.recurring]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{format(days[0], 'MMM d')} – {format(days[6], 'MMM d, yyyy')}</h2>
        <div className="flex items-center rounded-lg border bg-card">
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Previous week" onClick={() => onAnchor(dayKey(subWeeks(start, 1)))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="ghost" className="h-9 px-3" disabled={isSameWeek(start, now, { weekStartsOn: 1 })} onClick={() => onAnchor(today)}>This week</Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Next week" onClick={() => onAnchor(dayKey(addWeeks(start, 1)))}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-7">
        {days.map((d, i) => {
          const key = keys[i];
          const m = dayMetrics(idx, key, now.getTime());
          const tasks = sortTasks(idx.byDate.get(key)?.tasks ?? []);
          return (
            <button key={key} type="button" onClick={() => onOpenDay(key)}
              className={cn('flex min-h-[180px] flex-col bg-card p-3 text-left transition-colors hover:bg-muted/50', key === today && 'bg-accent/50')}>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase text-muted-foreground">{format(d, 'EEE')}</span>
                <span className={cn('text-lg font-bold tabular-nums', key === today && 'text-primary')}>{format(d, 'd')}</span>
              </div>
              <div className="mb-2 mt-1 flex justify-between text-[11px] text-muted-foreground">
                <span>{m.total ? `${m.done}/${m.total} done` : 'No tasks'}</span>
                {m.workedMin > 0 && <span>{fmtDuration(m.workedMin)}</span>}
              </div>
              <ul className="space-y-1">
                {tasks.slice(0, 6).map((t) => (
                  <li key={t.id} className="flex items-center gap-1.5 text-xs">
                    <span className={cn('h-2 w-2 shrink-0 rounded-full', DOT[taskState(t)])} />
                    <span className={cn('truncate', t.status === 'done' && 'text-muted-foreground line-through')}>{t.title}</span>
                  </li>
                ))}
                {tasks.length > 6 && <li className="text-[11px] text-muted-foreground">+{tasks.length - 6} more</li>}
              </ul>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {(['done', 'running', 'paused', 'todo'] as const).map((s) => (
          <span key={s} className="flex items-center gap-1.5"><span className={cn('h-2 w-2 rounded-full', DOT[s])} />{{ done: 'Completed', running: 'In progress', paused: 'Paused', todo: 'Pending' }[s]}</span>
        ))}
      </div>
    </div>
  );
}
