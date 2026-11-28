import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronDown, Copy, Flag, MoreHorizontal, Repeat, StickyNote, Trash2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@project/components/ui/dropdown-menu';
import { cn } from '@project/components/lib/utils';
import EditableText from './EditableText';
import TimeRange, { PlannedLabel } from './TimeRange';
import TaskTimer, { ElapsedTime } from './TaskTimer';
import TaskDetails from './TaskDetails';
import DeleteTaskDialog from './DeleteTaskDialog';
import CategoryBadge from './CategoryBadge';
import { useStore, type Task } from '../../lib/store';
import { taskState } from '../../lib/taskUtils';

const STATE_LABEL = { done: 'Completed', running: 'In progress', paused: 'Paused', todo: 'Not started' };
const STATE_CLASS = { done: 'text-primary', running: 'text-chart-2', paused: 'text-chart-5', todo: 'text-muted-foreground' };
const PRIORITY_CLASS = { high: 'text-destructive', medium: 'text-chart-2', low: 'text-muted-foreground' };

type Props = {
  task: Task;
  number: number;
  showCategory: boolean;
  autoEdit?: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (dir: -1 | 1) => void;
};

export default function TaskRow({ task, number, showCategory, autoEdit, canMoveUp, canMoveDown, onMove }: Props) {
  const { data, updateTask, setTaskStatus, duplicateTask } = useStore();
  const [details, setDetails] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const state = taskState(task);
  const category = data.taskCategories.find((c) => c.id === task.categoryId);
  const done = state === 'done';

  return (
    <li className={cn('relative border-b py-4 last:border-b-0', state === 'running' && 'bg-accent/40')}>
      {state === 'running' && <span className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-primary" />}
      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 sm:grid-cols-[3rem_minmax(0,1fr)_12.5rem]">
        {/* Number + quick complete */}
        <div className="flex flex-col items-center gap-2 pt-0.5">
          <span className="font-mono text-xs font-semibold text-muted-foreground">{String(number).padStart(2, '0')}</span>
          <button
            type="button"
            onClick={() => setTaskStatus(task.id, done ? 'todo' : 'done')}
            aria-label={done ? 'Mark as not completed' : 'Mark as completed'}
            className={cn('flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors', done ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:border-primary')}
          >
            {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </button>
        </div>

        {/* Title, description, controls */}
        <div className="min-w-0 space-y-1.5 pr-2">
          {(showCategory && category) || task.priority || task.recurrenceId ? (
            <div className="flex flex-wrap items-center gap-2">
              {showCategory && <CategoryBadge category={category} />}
              {task.priority && <span className={cn('flex items-center gap-1 text-[11px] font-semibold capitalize', PRIORITY_CLASS[task.priority])}><Flag className="h-3 w-3" />{task.priority}</span>}
              {task.recurrenceId && <Repeat className="h-3 w-3 text-muted-foreground" aria-label="Repeating task" />}
            </div>
          ) : null}
          <EditableText value={task.title} required autoEdit={autoEdit} placeholder="Task name" onSave={(v) => updateTask(task.id, { title: v })}
            className={cn('text-[15px] font-semibold leading-snug', done && 'text-muted-foreground line-through decoration-1')} />
          <EditableText value={task.description ?? ''} multiline placeholder="Add an explanation — what does done look like?" onSave={(v) => updateTask(task.id, { description: v || undefined })}
            className="text-sm leading-relaxed text-muted-foreground" />
          {task.notes && !details && (
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground"><StickyNote className="mt-0.5 h-3 w-3 shrink-0" /><span className="line-clamp-1">{task.notes}</span></p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <TaskTimer task={task} />
            <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => setDetails((d) => !d)}>
              Details<ChevronDown className={cn('h-3 w-3 transition-transform', details && 'rotate-180')} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="More actions"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={() => duplicateTask(task.id)}><Copy className="mr-2 h-4 w-4" />Duplicate</DropdownMenuItem>
                <DropdownMenuItem disabled={!canMoveUp} onSelect={() => onMove(-1)}><ArrowUp className="mr-2 h-4 w-4" />Move up</DropdownMenuItem>
                <DropdownMenuItem disabled={!canMoveDown} onSelect={() => onMove(1)}><ArrowDown className="mr-2 h-4 w-4" />Move down</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirmDelete(true)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Right-aligned times, like the margin of a planner */}
        <div className="col-start-2 mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:col-start-3 sm:mt-0 sm:flex-col sm:items-end sm:border-l sm:border-dashed sm:pl-3">
          <TimeRange task={task} />
          <span className="text-muted-foreground"><PlannedLabel task={task} /></span>
          <span className="text-muted-foreground">Actual <ElapsedTime task={task} className="font-semibold text-foreground" /></span>
          <span className={cn('font-medium', STATE_CLASS[state])}>{STATE_LABEL[state]}</span>
        </div>
      </div>
      {details && <div className="mt-3 sm:ml-[3.5rem]"><TaskDetails task={task} /></div>}
      <DeleteTaskDialog task={task} open={confirmDelete} onOpenChange={setConfirmDelete} />
    </li>
  );
}
