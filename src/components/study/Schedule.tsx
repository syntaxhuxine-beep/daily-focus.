import { Check } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import type { StudyDay } from '../../lib/studyStore';

const HOURS = Array.from({ length: 19 }, (_, i) => String(i + 5).padStart(2, '0'));

type Props = { day: StudyDay; isToday: boolean; update: (fn: (d: StudyDay) => StudyDay) => void };

export default function Schedule({ day, isToday, update }: Props) {
  const nowH = String(new Date().getHours()).padStart(2, '0');
  return (
    <div className="overflow-hidden rounded-md border border-foreground/15 bg-[hsl(25_55%_95%)]">
      {HOURS.map((h) => {
        const done = !!day.scheduleDone[h];
        const current = isToday && h === nowH;
        return (
          <div key={h} className={cn('flex items-stretch border-b border-foreground/15 last:border-0', current && 'bg-primary/10')}>
            <div className={cn('flex w-16 shrink-0 items-center justify-center border-r border-foreground/15 text-xs font-semibold tabular-nums', current && 'text-primary')}>{h}.00</div>
            <input value={day.schedule[h] ?? ''} placeholder={current ? 'Now…' : ''}
              onChange={(e) => update((d) => ({ ...d, schedule: { ...d.schedule, [h]: e.target.value } }))}
              className={cn('h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none', done && 'text-muted-foreground line-through')} aria-label={`${h}:00 plan`} />
            {day.schedule[h]?.trim() && (
              <button type="button" onClick={() => update((d) => ({ ...d, scheduleDone: { ...d.scheduleDone, [h]: !done } }))} aria-label="Toggle done" className="px-2">
                <span className={cn('flex h-4 w-4 items-center justify-center rounded-sm border border-foreground/40', done && 'border-primary bg-primary text-primary-foreground')}>
                  {done && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
