import { useState } from 'react';
import { Clock } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Button } from '@project/components/ui/button';
import { useStore, type Task } from '../../lib/store';
import { fmt12, fmtDuration, fromMin, plannedMinutes, toMin } from '../../lib/taskUtils';

/** Planned time only — never touches the task's actual work sessions. */
export default function TimeRange({ task }: { task: Task }) {
  const { updateTask } = useStore();
  const [open, setOpen] = useState(false);
  const planned = plannedMinutes(task);
  const { plannedStart: start, plannedEnd: end } = task;

  const setStart = (v: string) => {
    if (!v) return updateTask(task.id, { plannedStart: undefined, plannedMinutes: planned || undefined });
    if (end) return updateTask(task.id, { plannedStart: v, plannedMinutes: undefined });
    if (planned) return updateTask(task.id, { plannedStart: v, plannedEnd: fromMin(toMin(v) + planned), plannedMinutes: undefined });
    updateTask(task.id, { plannedStart: v });
  };
  const setEnd = (v: string) => {
    if (!v) return updateTask(task.id, { plannedEnd: undefined, plannedMinutes: planned || undefined });
    updateTask(task.id, { plannedEnd: v, plannedMinutes: start ? undefined : task.plannedMinutes });
  };
  const setDuration = (min: number) => {
    const m = Math.max(0, Math.min(1439, Math.round(min)));
    if (start) updateTask(task.id, { plannedEnd: m ? fromMin(toMin(start) + m) : undefined, plannedMinutes: undefined });
    else updateTask(task.id, { plannedMinutes: m || undefined });
  };

  const label = start && end ? `${fmt12(start)} – ${fmt12(end)}` : start ? `From ${fmt12(start)}` : end ? `Until ${fmt12(end)}` : 'Set time';

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="rounded-md px-1.5 py-0.5 text-right font-mono text-sm font-semibold tabular-nums transition-colors hover:bg-muted data-[empty=true]:font-sans data-[empty=true]:font-normal data-[empty=true]:text-muted-foreground"
          data-empty={!start && !end}
        >
          {!start && !end && <Clock className="mr-1 inline h-3.5 w-3.5" />}
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor={`s-${task.id}`} className="text-xs">Start</Label>
            <Input id={`s-${task.id}`} type="time" value={start ?? ''} onChange={(e) => setStart(e.target.value)} className="h-9" />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`e-${task.id}`} className="text-xs">End</Label>
            <Input id={`e-${task.id}`} type="time" value={end ?? ''} onChange={(e) => setEnd(e.target.value)} className="h-9" />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Planned duration</Label>
          <div className="flex items-center gap-2">
            <Input type="number" min={0} max={23} aria-label="Hours" value={Math.floor(planned / 60)} onChange={(e) => setDuration(Number(e.target.value || 0) * 60 + (planned % 60))} className="h-9 w-16" />
            <span className="text-xs text-muted-foreground">h</span>
            <Input type="number" min={0} max={59} step={5} aria-label="Minutes" value={planned % 60} onChange={(e) => setDuration(Math.floor(planned / 60) * 60 + Number(e.target.value || 0))} className="h-9 w-16" />
            <span className="text-xs text-muted-foreground">m</span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {start ? 'Changing the duration moves the end time.' : 'Set a start time to place this on your schedule.'}
            {start && end && toMin(end) <= toMin(start) && ' Ends after midnight.'}
          </p>
        </div>
        <div className="flex justify-between">
          <Button variant="ghost" size="sm" onClick={() => updateTask(task.id, { plannedStart: undefined, plannedEnd: undefined, plannedMinutes: undefined })}>Clear</Button>
          <Button size="sm" onClick={() => setOpen(false)}>Done</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function PlannedLabel({ task }: { task: Task }) {
  const p = plannedMinutes(task);
  return <span>{p ? `Planned ${fmtDuration(p)}` : 'No plan'}</span>;
}
