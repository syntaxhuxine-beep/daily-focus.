import { Repeat } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Label } from '@project/components/ui/label';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import EditableText from './EditableText';
import { useStore, type Priority, type RepeatRule, type Task } from '../../lib/store';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function TaskDetails({ task }: { task: Task }) {
  const { data, updateTask, setRepeat, applyToSeries } = useStore();
  const rec = data.recurring.find((r) => r.id === task.recurrenceId && (!r.endDate || r.endDate >= task.date));
  const rule = rec?.rule;
  const dow = parseISO(task.date).getDay();

  const changeRepeat = (type: string) => {
    if (type === 'none') return setRepeat(task.id, null);
    const next: RepeatRule = { type: type as RepeatRule['type'] };
    if (type === 'weekdays') next.weekdays = rule?.weekdays?.length ? rule.weekdays : [1, 2, 3, 4, 5];
    if (type === 'interval') next.every = rule?.every ?? 2;
    setRepeat(task.id, next);
  };

  return (
    <div className="grid gap-4 rounded-lg border border-dashed bg-muted/30 p-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label className="text-xs">Category</Label>
        <Select value={task.categoryId ?? 'none'} onValueChange={(v) => updateTask(task.id, { categoryId: v === 'none' ? undefined : v })}>
          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No category</SelectItem>
            {data.taskCategories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Priority</Label>
        <Select value={task.priority ?? 'none'} onValueChange={(v) => updateTask(task.id, { priority: v === 'none' ? undefined : (v as Priority) })}>
          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No priority</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label className="text-xs">Notes</Label>
        <EditableText value={task.notes ?? ''} placeholder="Add notes, links, or reflections…" multiline onSave={(v) => updateTask(task.id, { notes: v || undefined })} className="text-sm" />
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label className="flex items-center gap-1.5 text-xs"><Repeat className="h-3.5 w-3.5" />Repeat</Label>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={rule?.type ?? 'none'} onValueChange={changeRepeat}>
            <SelectTrigger className="h-9 w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Does not repeat</SelectItem>
              <SelectItem value="daily">Every day</SelectItem>
              <SelectItem value="weekdays">On selected weekdays</SelectItem>
              <SelectItem value="weekly">Every week ({format(parseISO(task.date), 'EEEE')})</SelectItem>
              <SelectItem value="monthly">Every month (day {parseISO(task.date).getDate()})</SelectItem>
              <SelectItem value="interval">Every N days</SelectItem>
            </SelectContent>
          </Select>
          {rule?.type === 'weekdays' && (
            <div className="flex gap-1">
              {WEEKDAYS.map((d, i) => {
                const on = rule.weekdays?.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const days = on ? rule.weekdays!.filter((x) => x !== i) : [...(rule.weekdays ?? []), i];
                      if (!days.length) return toast('Pick at least one day');
                      setRepeat(task.id, { type: 'weekdays', weekdays: days.sort() });
                    }}
                    className={cn('h-8 w-8 rounded-md border text-xs font-semibold', on ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground', i === dow && !on && 'border-primary/50')}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          )}
          {rule?.type === 'interval' && (
            <div className="flex items-center gap-2 text-sm">
              every
              <Input type="number" min={1} max={365} value={rule.every ?? 2} className="h-9 w-20"
                onChange={(e) => { const n = Number(e.target.value); if (n >= 1 && n <= 365) setRepeat(task.id, { type: 'interval', every: n }); }} />
              days
            </div>
          )}
        </div>
        {rec && (
          <div className="flex flex-col gap-2 rounded-md bg-card p-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>Edits on this row change <b className="text-foreground">this day only</b>. To update the schedule:</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { applyToSeries(task.id, 'future'); toast('Applied to this and future days'); }}>This & future</Button>
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { applyToSeries(task.id, 'all'); toast('Applied to the whole schedule'); }}>Entire schedule</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
