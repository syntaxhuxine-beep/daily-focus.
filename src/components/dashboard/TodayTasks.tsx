import { Circle, CircleCheck, CircleDot, ListChecks, Trash2 } from 'lucide-react';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import DashCard from './DashCard';
import EmptyState from './EmptyState';
import QuickAdd from './QuickAdd';
import { dayKey, useStore, type TaskStatus } from '../../lib/store';

const STATUS: Record<TaskStatus, { label: string; icon: typeof Circle; className: string; next: TaskStatus }> = {
  todo: { label: 'To do', icon: Circle, className: 'text-muted-foreground', next: 'in_progress' },
  in_progress: { label: 'In progress', icon: CircleDot, className: 'text-chart-2', next: 'done' },
  done: { label: 'Done', icon: CircleCheck, className: 'text-primary', next: 'todo' },
};

export default function TodayTasks() {
  const { data, addTask, setTaskStatus, deleteTask } = useStore();
  const tasks = data.tasks.filter((t) => t.date === dayKey());

  return (
    <DashCard title="Today's tasks" action={<Badge variant="secondary">{tasks.length}</Badge>}>
      <QuickAdd placeholder="Add a task for today…" onAdd={addTask} />
      {tasks.length === 0 ? (
        <EmptyState icon={ListChecks} title="No tasks yet" text="Add one above. Click a task's icon to move it to in progress, then done." />
      ) : (
        <ul className="-mx-2 max-h-72 space-y-0.5 overflow-y-auto">
          {tasks.map((t) => {
            const s = STATUS[t.status];
            return (
              <li key={t.id} className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/60">
                <button onClick={() => setTaskStatus(t.id, s.next)} aria-label={`Mark as ${STATUS[s.next].label}`} className={s.className}>
                  <s.icon className="h-[18px] w-[18px]" />
                </button>
                <span className={cn('min-w-0 flex-1 truncate text-sm', t.status === 'done' && 'text-muted-foreground line-through')}>
                  {t.title}
                </span>
                <span className={cn('hidden shrink-0 text-xs sm:inline', s.className)}>{s.label}</span>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => deleteTask(t.id)} aria-label="Delete task">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </DashCard>
  );
}
