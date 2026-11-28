import { format } from 'date-fns';
import { Check, StickyNote } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@project/components/ui/tooltip';
import HabitRowMenu from './HabitRowMenu';
import { dayKey, useStore, type Habit } from '../../lib/store';
import type { MonthStats } from '../../lib/habitStats';

type Props = { stats: MonthStats; onEdit: (h: Habit) => void };

const WEEK_VARS = ['--chart-3', '--chart-1', '--chart-5', '--chart-2', '--chart-4', '--chart-3'];
const wc = (w: number, a: number) => `hsl(var(${WEEK_VARS[w % WEEK_VARS.length]}) / ${a})`;
const stickyCell = 'sticky left-0 z-10 border-r bg-card';

export default function HabitGrid({ stats, onEdit }: Props) {
  const { data, toggleHabit } = useStore();
  const today = dayKey();
  const weekOf = (d: Date) => Math.floor((d.getDate() - 1 + stats.offset) / 7);
  const bands: { w: number; span: number }[] = [];
  stats.days.forEach(({ date }) => {
    const w = weekOf(date);
    const last = bands[bands.length - 1];
    last && last.w === w ? last.span++ : bands.push({ w, span: 1 });
  });

  return (
    <TooltipProvider delayDuration={200}>
      <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border bg-card shadow-sm" role="region" aria-label="Monthly habit grid; scroll horizontally to see all dates" tabIndex={0}>
        <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th rowSpan={2} className={cn(stickyCell, 'z-20 min-w-[150px] border-b bg-chart-3/10 px-3 py-2 text-left text-xs font-bold uppercase tracking-wider sm:min-w-[200px]')}>Daily habits</th>
              <th rowSpan={2} className="border-b border-r bg-chart-3/10 px-2 text-xs font-bold uppercase">Goal</th>
              {bands.map((b, i) => (
                <th key={i} colSpan={b.span} className="border-b border-r py-1.5 text-xs font-semibold" style={{ background: wc(b.w, 0.35) }}>
                  {b.span < 7 && i === bands.length - 1 && i > 3 ? 'Extra days' : `Week ${i + 1}`}
                </th>
              ))}
              <th colSpan={3} rowSpan={2} className="min-w-[180px] border-b border-l bg-chart-3/10 px-2 text-xs font-bold uppercase tracking-wider">Progress</th>
            </tr>
            <tr>
              {stats.days.map(({ date, key }) => (
                <th key={key} className={cn('min-w-8 border-b px-0 py-1 text-center font-medium', key === today && 'ring-2 ring-inset ring-primary')} style={{ background: wc(weekOf(date), 0.15) }}>
                  <div className="text-[10px] text-muted-foreground">{format(date, 'EEE')}</div>
                  <div className="text-xs tabular-nums">{format(date, 'd')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.habits.map((h, i) => {
              const row = stats.perHabit[i];
              return (
                <tr key={h.id} className="group">
                  <td className={cn(stickyCell, 'border-b px-2 py-1 group-last:border-b-0')}>
                    <div className="flex items-center gap-1">
                      <HabitRowMenu habit={h} isFirst={i === 0} isLast={i === data.habits.length - 1} onEdit={() => onEdit(h)} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium" title={h.name}>{h.name}</div>
                        {h.category && <div className="truncate text-[11px] text-muted-foreground">{h.category}</div>}
                      </div>
                      {h.notes && (
                        <Tooltip>
                          <TooltipTrigger asChild><StickyNote className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /></TooltipTrigger>
                          <TooltipContent className="max-w-60">{h.notes}</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </td>
                  <td className="border-b border-r text-center text-xs font-semibold tabular-nums group-last:border-b-0">{row.goal}</td>
                  {stats.days.map(({ date, key }) => {
                    const done = stats.isDone(h.id, key);
                    const future = key > today;
                    return (
                      <td key={key} className="border-b p-0 text-center group-last:border-b-0" style={{ background: wc(weekOf(date), key === today ? 0.25 : 0.06) }}>
                        <button disabled={future} onClick={() => toggleHabit(h.id, key)}
                          aria-label={`${h.name}, ${format(date, 'MMM d')}: ${done ? 'completed' : 'not completed'}`}
                          className="flex h-9 w-full items-center justify-center disabled:cursor-not-allowed disabled:opacity-30">
                          {done ? (
                            <span className="flex h-5 w-5 items-center justify-center rounded text-white" style={{ background: wc(weekOf(date), 1) }}>
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>
                          ) : (
                            <span className="h-5 w-5 rounded border border-input bg-card transition-colors hover:border-primary" />
                          )}
                        </button>
                      </td>
                    );
                  })}
                  <td className="whitespace-nowrap border-b border-l px-2 text-center text-xs tabular-nums group-last:border-b-0">{row.done}/{row.goal}</td>
                  <td className="w-24 border-b px-1 group-last:border-b-0">
                    <div className="relative h-4 rounded bg-muted">
                      <div className="absolute inset-y-0 left-0 rounded bg-chart-1/70" style={{ width: `${row.goalPct}%` }} />
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold">{row.goalPct}%</span>
                    </div>
                  </td>
                  <td className="border-b px-2 text-center text-xs font-semibold tabular-nums group-last:border-b-0" title="Current streak">🔥{row.current}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </TooltipProvider>
  );
}
