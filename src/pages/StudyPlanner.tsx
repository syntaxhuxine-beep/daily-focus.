import { addDays, format, parseISO, subDays } from 'date-fns';
import { ChevronLeft, ChevronRight, CopyPlus, Printer } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import Section from '../components/study/Section';
import CheckList from '../components/study/CheckList';
import Schedule from '../components/study/Schedule';
import BreakItDown from '../components/study/BreakItDown';
import PositivityCheck from '../components/study/PositivityCheck';
import StudyTimer from '../components/study/StudyTimer';
import StudyTracker from '../components/study/StudyTracker';
import { cn } from '@project/components/lib/utils';
import { dayKey } from '../lib/store';
import { uid, useStudyDay } from '../lib/studyStore';

export default function StudyPlanner() {
  const [date, setDate] = useState(() => dayKey());
  const [view, setView] = useState<'planner' | 'tracker'>('planner');
  const { day, all, update } = useStudyDay(date);
  const isToday = date === dayKey();
  const shift = (n: number) => setDate(dayKey(addDays(parseISO(date), n)));

  const steps = day.breakdown.flatMap((b) => b.steps);
  const items = [...day.priorities, ...steps];
  const progress = items.length ? Math.round((items.filter((i) => i.done).length / items.length) * 100) : 0;

  const carryOver = () => {
    const prev = all[dayKey(subDays(parseISO(date), 1))]?.priorities?.filter((p) => !p.done) ?? [];
    const fresh = prev.filter((p) => !day.priorities.some((x) => x.text === p.text));
    if (!fresh.length) return toast('No unfinished priorities from the previous day');
    update((d) => ({ ...d, priorities: [...d.priorities, ...fresh.map((p) => ({ ...p, id: uid(), done: false }))] }));
    toast.success(`Carried over ${fresh.length} priorit${fresh.length === 1 ? 'y' : 'ies'}`);
  };

  return (
    <div className="planner-paper -m-4 min-h-full p-4 sm:-m-6 sm:p-6 print:m-0">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex justify-center gap-1 print:hidden">
          {(['planner', 'tracker'] as const).map((v) => (
            <button key={v} type="button" onClick={() => setView(v)}
              className={cn('rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition', view === v ? 'bg-primary text-primary-foreground' : 'planner-subtle text-muted-foreground hover:text-foreground')}>
              {v === 'planner' ? 'Daily planner' : 'Study tracker'}
            </button>
          ))}
        </div>
        {view === 'tracker' ? <StudyTracker all={all} onOpen={(k) => { setDate(k); setView('planner'); }} /> : <>
        <header className="grid gap-4 md:grid-cols-[260px_1fr]">
          <div className="text-center md:text-left">
            <h1 className="font-script text-5xl leading-none sm:text-7xl">Today</h1>
            <p className="mt-1 pl-1 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">Study planner</p>
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 rounded-md planner-surface px-3 py-2">
              <span className="font-script text-xl">date</span>
              <span className="min-w-0 flex-1 basis-[9rem] border-b border-dashed border-foreground/20 pb-0.5 text-sm font-semibold">{format(parseISO(date), 'EEEE, d MMMM yyyy')}</span>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => shift(-1)} aria-label="Previous day"><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" disabled={isToday} onClick={() => setDate(dayKey())}>Today</Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => shift(1)} aria-label="Next day"><ChevronRight className="h-4 w-4" /></Button>
            </div>
            <div className="flex items-center gap-2 rounded-md planner-surface px-3 py-2">
              <span className="shrink-0 font-script text-xl">daily highlight</span>
              <input value={day.highlight} onChange={(e) => update((d) => ({ ...d, highlight: e.target.value }))} maxLength={120}
                placeholder="The one thing that will make today great" className="min-w-0 flex-1 border-b border-dashed border-foreground/20 bg-transparent pb-0.5 text-sm outline-none" />
            </div>
            <div className="flex items-center gap-3 px-1">
              <div className="h-2 flex-1 rounded-full planner-progress-track"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} /></div>
              <span className="text-xs font-semibold tabular-nums">{progress}% done</span>
              <Button variant="outline" size="sm" className="h-7 text-xs print:hidden" onClick={() => window.print()}><Printer className="mr-1 h-3.5 w-3.5" />Print</Button>
            </div>
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(240px,1fr)_2fr]">
          <Section title="Schedule" bodyClass="p-0"><Schedule day={day} isToday={isToday} update={update} /></Section>
          <div className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-5">
                <Section title="Priorities" action={<Button variant="ghost" size="sm" className="h-7 text-xs print:hidden" onClick={carryOver}><CopyPlus className="mr-1 h-3.5 w-3.5" />From yesterday</Button>}>
                  <CheckList items={day.priorities} placeholder="Add a priority (top 5)" max={5} onChange={(priorities) => update((d) => ({ ...d, priorities }))} />
                </Section>
                <PositivityCheck day={day} update={update} />
              </div>
              <div className="space-y-5">
                <Section title="Break it down"><BreakItDown day={day} update={update} /></Section>
                <StudyTimer day={day} update={update} />
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-[1fr_240px]">
              <Section title="Notes" bodyClass="planner-dots">
                <Textarea value={day.notes} onChange={(e) => update((d) => ({ ...d, notes: e.target.value }))} rows={9}
                  placeholder="Formulas, ideas, things to revise…" className="resize-none border-0 bg-transparent font-hand text-xl shadow-none focus-visible:ring-0" />
              </Section>
              <div className="relative mt-4 rotate-1 rounded-sm bg-card p-3 pt-5 shadow-md">
                <div className="absolute -top-2 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 bg-[hsl(12_40%_50%)]/80" />
                <p className="text-right font-script text-2xl">i'm grateful for</p>
                <div className="mt-2 space-y-2 planner-note p-3">
                  {day.gratitude.map((g, i) => (
                    <input key={i} value={g} maxLength={80} placeholder={`${i + 1}.`}
                      onChange={(e) => update((d) => ({ ...d, gratitude: d.gratitude.map((x, j) => (j === i ? e.target.value : x)) }))}
                      className="w-full border-b border-foreground/20 bg-transparent font-hand text-lg outline-none" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        </>}
      </div>
    </div>
  );
}
