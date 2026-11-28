import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ListFilter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import DashCard from '../dashboard/DashCard';
import EmptyState from '../dashboard/EmptyState';
import CategoryBadge from './CategoryBadge';
import { useStore, type Task } from '../../lib/store';
import { actualMinutes, fmtDuration, plannedMinutes, taskState } from '../../lib/taskUtils';

const PRI = { high: 3, medium: 2, low: 1 } as const;
const STATE = { done: 'Completed', running: 'In progress', paused: 'Paused', todo: 'Pending' };
type Sort = 'date' | 'priority' | 'status' | 'actual';

export default function TaskTable({ tasks, onOpenDay }: { tasks: Task[]; onOpenDay: (k: string) => void }) {
  const { data } = useStore();
  const [status, setStatus] = useState('all');
  const [cat, setCat] = useState('all');
  const [pri, setPri] = useState('all');
  const [sort, setSort] = useState<Sort>('date');
  const [limit, setLimit] = useState(25);

  const rows = useMemo(() => {
    const f = tasks.filter((t) =>
      (status === 'all' || (status === 'pending' ? t.status !== 'done' : taskState(t) === status)) &&
      (cat === 'all' || (cat === 'none' ? !t.categoryId : t.categoryId === cat)) &&
      (pri === 'all' || (pri === 'none' ? !t.priority : t.priority === pri))
    );
    const by: Record<Sort, (a: Task, b: Task) => number> = {
      date: (a, b) => b.date.localeCompare(a.date) || (a.order ?? 0) - (b.order ?? 0),
      priority: (a, b) => (b.priority ? PRI[b.priority] : 0) - (a.priority ? PRI[a.priority] : 0),
      status: (a, b) => a.status.localeCompare(b.status),
      actual: (a, b) => actualMinutes(b) - actualMinutes(a),
    };
    return f.sort(by[sort]);
  }, [tasks, status, cat, pri, sort]);

  const sel = (value: string, onChange: (v: string) => void, items: [string, string][], label: string) => (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-8 w-full text-xs sm:w-36" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{items.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );

  return (
    <DashCard title={`Tasks (${rows.length})`}>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {sel(status, setStatus, [['all', 'All statuses'], ['pending', 'Not completed'], ['done', 'Completed'], ['running', 'In progress'], ['paused', 'Paused'], ['todo', 'Not started']], 'Status')}
        {sel(cat, setCat, [['all', 'All categories'], ['none', 'Uncategorised'], ...data.taskCategories.map((c) => [c.id, c.name] as [string, string])], 'Category')}
        {sel(pri, setPri, [['all', 'All priorities'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low'], ['none', 'No priority']], 'Priority')}
        {sel(sort, (v) => setSort(v as Sort), [['date', 'Sort: Date'], ['priority', 'Sort: Priority'], ['status', 'Sort: Status'], ['actual', 'Sort: Time tracked']], 'Sort')}
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={ListFilter} title="No matching tasks" text="Try another period or clear the filters." />
      ) : (
        <div className="-mx-5 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Date</TableHead><TableHead>Task</TableHead><TableHead>Category</TableHead>
                <TableHead>Status</TableHead><TableHead className="text-right">Planned</TableHead><TableHead className="pr-5 text-right">Actual</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, limit).map((t) => {
                const s = taskState(t);
                return (
                  <TableRow key={t.id} className="cursor-pointer" onClick={() => onOpenDay(t.date)}>
                    <TableCell className="whitespace-nowrap pl-5 text-xs text-muted-foreground">{format(parseISO(t.date), 'd MMM')}</TableCell>
                    <TableCell className="max-w-[220px]"><span className="block truncate font-medium">{t.title}</span>{t.priority && <span className="text-[11px] capitalize text-muted-foreground">{t.priority} priority</span>}</TableCell>
                    <TableCell><CategoryBadge category={data.taskCategories.find((c) => c.id === t.categoryId)} /></TableCell>
                    <TableCell className={cn('whitespace-nowrap text-xs font-medium', s === 'done' ? 'text-primary' : s === 'running' ? 'text-chart-2' : 'text-muted-foreground')}>{STATE[s]}</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{fmtDuration(plannedMinutes(t))}</TableCell>
                    <TableCell className="pr-5 text-right text-xs tabular-nums">{fmtDuration(actualMinutes(t))}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {rows.length > limit && <Button variant="ghost" size="sm" className="mt-2 self-center" onClick={() => setLimit((l) => l + 25)}>Show more</Button>}
    </DashCard>
  );
}
