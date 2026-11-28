import { addDays, differenceInCalendarDays, format, parseISO, subDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Flame, Trophy } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { DatePicker } from '@project/components/ui/date-picker';
import EditableText from './EditableText';
import TargetSettings from './TargetSettings';
import { dayKey, useStore } from '../../lib/store';
import { buildIndex, streakInfo } from '../../lib/taskUtils';

type Props = { date: string; onDate: (key: string) => void; now: Date };

export default function DiaryHeader({ date, onDate, now }: Props) {
  const { data, setDayNote } = useStore();
  const d = parseISO(date);
  const today = dayKey(now);
  const first = buildIndex(data).firstDate;
  const dayNum = first && date >= first ? differenceInCalendarDays(d, parseISO(first)) + 1 : null;
  const s = streakInfo(data, now, date);
  const note = data.dayNotes[date] ?? {};
  const isPast = date < today;

  return (
    <div className="space-y-4 border-b pb-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            {format(d, 'd MMMM yyyy')}
            {dayNum && <span className="font-medium text-muted-foreground"> — Day {dayNum}</span>}
          </h1>
          <p className="text-sm text-muted-foreground">
            {format(d, 'EEEE')}
            {date === today ? ' · Today' : isPast ? ` · ${differenceInCalendarDays(parseISO(today), d)} days ago` : ' · Upcoming'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border bg-card">
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Previous day" onClick={() => onDate(dayKey(subDays(d, 1)))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="ghost" className="h-9 px-3" disabled={date === today} onClick={() => onDate(today)}>Today</Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Next day" onClick={() => onDate(dayKey(addDays(d, 1)))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
          <DatePicker value={d} onChange={(v) => v && onDate(dayKey(v))} className="h-9 w-40" />
        </div>
      </div>

      <EditableText value={note.heading ?? ''} placeholder="Theme for the day — e.g. Lock in 🔒" onSave={(v) => setDayNote(date, { heading: v || undefined })}
        className="text-xl font-semibold" inputClassName="text-lg font-semibold" />
      <EditableText value={note.intention ?? ''} multiline placeholder="Daily note or intention…" onSave={(v) => setDayNote(date, { intention: v || undefined })}
        className="text-sm text-muted-foreground" />

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
          <Flame className="h-4 w-4" />
          {isPast
            ? s.atDate ? `Day ${s.atDate} of your streak on this date` : 'Target not reached this day'
            : s.current ? `Day ${s.current} of your Lock In streak` : 'Start your Lock In streak today'}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-muted-foreground">
          <Trophy className="h-3.5 w-3.5" />Best {s.best} {s.best === 1 ? 'day' : 'days'}
        </span>
        <TargetSettings />
      </div>
    </div>
  );
}
