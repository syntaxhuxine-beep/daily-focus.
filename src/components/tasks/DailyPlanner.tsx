import { useEffect, useState } from 'react';
import { ChevronDown, NotebookPen, Plus } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Switch } from '@project/components/ui/switch';
import { Label } from '@project/components/ui/label';
import { cn } from '@project/components/lib/utils';
import TaskRow from './TaskRow';
import CategoryManager from './CategoryManager';
import { catColor } from './CategoryBadge';
import { useStore, type Task, type TaskCategory } from '../../lib/store';
import { usePreferences } from '../../lib/preferences';
import { sortTasks } from '../../lib/taskUtils';

type Group = { key: string; category?: TaskCategory; tasks: Task[] };

export default function DailyPlanner({ date }: { date: string }) {
  const { data, addTask, reorderTasks, ensureOccurrences } = useStore();
  const { prefs, update } = usePreferences();
  const [newId, setNewId] = useState<string | null>(null);

  useEffect(() => {
    ensureOccurrences([date]);
  }, [date, data.recurring]); // eslint-disable-line react-hooks/exhaustive-deps

  const tasks = sortTasks(data.tasks.filter((t) => t.date === date));
  const numberOf = new Map(tasks.map((t, i) => [t.id, i + 1]));
  const grouped = prefs.groupTasks;

  const add = (categoryId?: string) => setNewId(addTask({ title: 'New task', categoryId }, date));

  /** Swap a task with its neighbour inside the list it's shown in, then renumber the whole day. */
  const move = (list: Task[], id: string, dir: -1 | 1) => {
    const i = list.findIndex((t) => t.id === id);
    const other = list[i + dir];
    if (!other) return;
    const ids = tasks.map((t) => t.id);
    const a = ids.indexOf(id);
    const b = ids.indexOf(other.id);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    reorderTasks(ids);
  };

  const renderList = (list: Task[]) => (
    <ol>
      {list.map((t, i) => (
        <TaskRow key={t.id} task={t} number={numberOf.get(t.id)!} showCategory={!grouped} autoEdit={t.id === newId}
          canMoveUp={i > 0} canMoveDown={i < list.length - 1} onMove={(dir) => move(list, t.id, dir)} />
      ))}
    </ol>
  );

  const groups: Group[] = [
    ...data.taskCategories.map((c) => ({ key: c.id, category: c, tasks: tasks.filter((t) => t.categoryId === c.id) })),
    { key: 'none', tasks: tasks.filter((t) => !data.taskCategories.some((c) => c.id === t.categoryId)) },
  ].filter((g) => g.tasks.length);

  const toggleGroup = (key: string) =>
    update({ collapsedGroups: prefs.collapsedGroups.includes(key) ? prefs.collapsedGroups.filter((k) => k !== key) : [...prefs.collapsedGroups, key] });

  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Switch id="group-tasks" checked={grouped} onCheckedChange={(v) => update({ groupTasks: v })} />
          <Label htmlFor="group-tasks" className="text-sm">Group by category</Label>
        </div>
        <div className="flex gap-2">
          <CategoryManager />
          <Button size="sm" className="h-9" onClick={() => add()}><Plus className="mr-1.5 h-4 w-4" />Add task</Button>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
          <NotebookPen className="h-8 w-8 text-muted-foreground" />
          <div>
            <p className="font-semibold">A blank page</p>
            <p className="text-sm text-muted-foreground">Write down what you'll work on today — one task per line.</p>
          </div>
          <Button onClick={() => add()}><Plus className="mr-1.5 h-4 w-4" />Add your first task</Button>
        </div>
      ) : !grouped ? (
        renderList(tasks)
      ) : (
        <div className="space-y-5">
          {groups.map((g) => {
            const collapsed = prefs.collapsedGroups.includes(g.key);
            const done = g.tasks.filter((t) => t.status === 'done').length;
            return (
              <div key={g.key}>
                <div className="flex items-center gap-2 border-b-2 pb-1.5" style={{ borderColor: catColor(g.category, 0.5) }}>
                  <button type="button" onClick={() => toggleGroup(g.key)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                    <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', collapsed && '-rotate-90')} />
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-muted-foreground" style={{ backgroundColor: catColor(g.category) }} />
                    <span className="truncate text-sm font-bold uppercase tracking-wide">{g.category?.name ?? 'Uncategorised'}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{done}/{g.tasks.length}</span>
                  </button>
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => add(g.category?.id)}><Plus className="mr-1 h-3 w-3" />Add</Button>
                </div>
                {!collapsed && renderList(g.tasks)}
              </div>
            );
          })}
        </div>
      )}

      {tasks.length > 0 && (
        <button type="button" onClick={() => add()} className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
          <Plus className="h-4 w-4" />Add another task
        </button>
      )}
    </section>
  );
}
