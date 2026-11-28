import { Repeat, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Checkbox } from '@project/components/ui/checkbox';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import DashCard from './DashCard';
import EmptyState from './EmptyState';
import QuickAdd from './QuickAdd';
import { dayKey, useStore } from '../../lib/store';

export default function TodayHabits() {
  const { data, addHabit, toggleHabit, deleteHabit } = useStore();
  const today = dayKey();
  const done = new Set(data.habitLogs.filter((l) => l.date === today).map((l) => l.habitId));

  return (
    <DashCard title="Today's habits" action={<Link to="/habits" className="text-xs font-medium text-primary hover:underline">Open tracker</Link>}>
      <QuickAdd placeholder="Add a daily habit…" onAdd={addHabit} />
      {data.habits.length === 0 ? (
        <EmptyState icon={Repeat} title="No habits yet" text="Add a habit like “Read 20 pages” and check it off each day to build a streak." />
      ) : (
        <ul className="-mx-2 max-h-72 space-y-0.5 overflow-y-auto">
          {data.habits.map((h) => (
            <li key={h.id} className="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted/60">
              <Checkbox id={`h-${h.id}`} checked={done.has(h.id)} onCheckedChange={() => toggleHabit(h.id)} />
              <label htmlFor={`h-${h.id}`} className={cn('min-w-0 flex-1 cursor-pointer truncate text-sm', done.has(h.id) && 'text-muted-foreground line-through')}>
                {h.name}
              </label>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => deleteHabit(h.id)} aria-label="Delete habit">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </DashCard>
  );
}
