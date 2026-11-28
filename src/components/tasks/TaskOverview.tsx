import { useState, type FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import { AlertTriangle, BellRing, CalendarClock, Check, Plus } from 'lucide-react';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import CategoryBadge from './CategoryBadge';
import TaskTable from './TaskTable';
import { TaskCharts, TaskKpis, panel, useTaskMetrics } from './TaskOverviewCharts';
import { useStore, type Task } from '../../lib/store';

function Item({ t, onOpen, showDate }: { t: Task; onOpen: () => void; showDate?: boolean }) {
  const { data, setTaskStatus } = useStore();
  const done = t.status === 'done';
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-background px-2 py-1.5">
      <button type="button" aria-label={done ? 'Mark not done' : 'Mark done'} onClick={() => setTaskStatus(t.id, done ? 'todo' : 'done')}
        className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded border', done ? 'border-primary bg-primary text-primary-foreground' : 'border-input')}>
        {done && <Check className="h-3 w-3" strokeWidth={3} />}
      </button>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <span className={cn('block truncate text-xs font-medium', done && 'text-muted-foreground line-through')}>{t.title}</span>
        {showDate && <span className="text-[10px] text-muted-foreground">{format(parseISO(t.date), 'EEE, d MMM')}</span>}
      </button>
      <CategoryBadge category={data.taskCategories.find((c) => c.id === t.categoryId)} />
    </div>
  );
}

function Notice({ icon: Icon, text, sub, tone }: { icon: typeof BellRing; text: string; sub: string; tone: string }) {
  return (
    <div className="flex gap-2 rounded-lg border-l-4 bg-background p-2" style={{ borderColor: `hsl(var(${tone}))` }}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: `hsl(var(${tone}))` }} />
      <div><p className="text-xs font-semibold">{text}</p><p className="text-[10px] text-muted-foreground">{sub}</p></div>
    </div>
  );
}

function SidePanel({ m, onOpenDay }: { m: ReturnType<typeof useTaskMetrics>; onOpenDay: (k: string) => void }) {
  const { data, addTask } = useStore();
  const [title, setTitle] = useState('');
  const today = data.tasks.filter((t) => t.date === m.today).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title.trim(), m.today);
    setTitle('');
  };
  const head = 'mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground';
  return (
    <aside className="flex flex-col gap-4">
      <div className={`${panel} bg-chart-3/5`}>
        <h3 className={head}>Notifications</h3>
        <div className="space-y-2">
          <Notice icon={BellRing} tone="--chart-3" text={`${m.dueToday.length} task${m.dueToday.length === 1 ? '' : 's'} due today`} sub="Open items for today" />
          <Notice icon={CalendarClock} tone="--chart-2" text={`${m.dueTomorrow.length} due tomorrow`} sub="Plan ahead" />
          <Notice icon={AlertTriangle} tone="--chart-4" text={`${m.overdue.length} overdue`} sub={m.overdue.length ? 'Reschedule or complete them' : 'All caught up'} />
        </div>
      </div>
      <div className={panel}>
        <h3 className={head}>Today · {today.filter((t) => t.status === 'done').length}/{today.length}</h3>
        <form onSubmit={add} className="mb-2 flex gap-1.5">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task for today" className="h-8 text-xs" maxLength={120} />
          <Button type="submit" size="icon" className="h-8 w-8 shrink-0" disabled={!title.trim()} aria-label="Add task"><Plus className="h-4 w-4" /></Button>
        </form>
        <div className="max-h-64 space-y-1.5 overflow-y-auto">
          {today.length === 0 ? <p className="py-3 text-center text-xs text-muted-foreground">No tasks today</p>
            : today.map((t) => <Item key={t.id} t={t} onOpen={() => onOpenDay(t.date)} />)}
        </div>
      </div>
      <div className={panel}>
        <h3 className={head}>Upcoming (7 days)</h3>
        <div className="max-h-64 space-y-1.5 overflow-y-auto">
          {m.upcoming.length === 0 ? <p className="py-3 text-center text-xs text-muted-foreground">Nothing scheduled</p>
            : m.upcoming.slice(0, 15).map((t) => <Item key={t.id} t={t} showDate onOpen={() => onOpenDay(t.date)} />)}
        </div>
      </div>
    </aside>
  );
}

export default function TaskOverview({ now, onOpenDay }: { now: Date; onOpenDay: (k: string) => void }) {
  const m = useTaskMetrics(now);
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[260px_1fr]">
      <SidePanel m={m} onOpenDay={onOpenDay} />
      <div className="min-w-0 space-y-4">
        <TaskKpis m={m} />
        <TaskCharts m={m} now={now} />
        <TaskTable tasks={m.tasks} onOpenDay={onOpenDay} />
      </div>
    </div>
  );
}
