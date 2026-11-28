import { addDays, addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, parseISO, setYear, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { cn } from '@project/components/lib/utils';
import { dayKey, useStore } from '../../lib/store';
import { buildIndex, dayMetrics, targetProgress } from '../../lib/taskUtils';

type Props = { anchor: string; onAnchor: (k: string) => void; onOpenDay: (k: string) => void; now: Date };

export default function MonthView({ anchor, onAnchor, onOpenDay, now }: Props) {
  const { data } = useStore();
  const month = startOfMonth(parseISO(anchor));
  const days = eachDayOfInterval({ start: startOfWeek(month, { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) });
  const idx = buildIndex(data);
  const today = dayKey(now);
  const firstYear = Number((idx.firstDate ?? today).slice(0, 4));
  const years = Array.from({ length: now.getFullYear() + 2 - Math.min(firstYear, now.getFullYear()) + 1 }, (_, i) => Math.min(firstYear, now.getFullYear()) + i);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{format(month, 'MMMM yyyy')}</h2>
        <div className="flex items-center gap-2">
          <Select value={String(month.getFullYear())} onValueChange={(y) => onAnchor(dayKey(setYear(month, Number(y))))}>
            <SelectTrigger className="h-9 w-24"><SelectValue /></SelectTrigger>
            <SelectContent>{years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
          </Select>
          <div className="flex items-center rounded-lg border bg-card">
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Previous month" onClick={() => onAnchor(dayKey(subMonths(month, 1)))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" className="h-9 px-3" disabled={isSameMonth(month, now)} onClick={() => onAnchor(today)}>Today</Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Next month" onClick={() => onAnchor(dayKey(addMonths(month, 1)))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-border">
        <div className="grid grid-cols-7 gap-px">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="bg-muted/60 py-2 text-center text-[11px] font-semibold uppercase text-muted-foreground">
              {format(addDays(startOfWeek(month, { weekStartsOn: 1 }), i), 'EEE')}
            </div>
          ))}
          {days.map((d) => {
            const key = dayKey(d);
            const m = dayMetrics(idx, key, now.getTime());
            const met = key <= today && targetProgress(m, data.dailyTarget).met;
            const inMonth = isSameMonth(d, month);
            return (
              <button key={key} type="button" onClick={() => onOpenDay(key)}
                className={cn('flex aspect-square min-h-14 flex-col bg-card p-1.5 text-left transition-colors hover:bg-muted/50 sm:aspect-auto sm:h-24 sm:p-2', !inMonth && 'bg-muted/30 text-muted-foreground/60')}>
                <div className="flex items-center justify-between">
                  <span className={cn('flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums', key === today && 'bg-primary text-primary-foreground')}>{format(d, 'd')}</span>
                  {met && <Flame className="h-3.5 w-3.5 text-chart-2" aria-label="Target reached" />}
                </div>
                {m.total > 0 && (
                  <div className="mt-auto space-y-1">
                    <p className="hidden text-[11px] text-muted-foreground sm:block">{m.done}/{m.total} · {m.pct}%</p>
                    <div className="h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${m.pct}%` }} /></div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Flame className="h-3.5 w-3.5 text-chart-2" />Daily target reached</p>
    </div>
  );
}
