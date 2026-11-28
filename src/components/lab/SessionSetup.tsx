import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Segmented } from './LabUI';
import { useStore } from '../../lib/store';
import { startTimer, useLab, localDay } from '../../lib/labStore';

type Props = { open: boolean; onOpenChange: (o: boolean) => void; initial?: { technique?: 'pomodoro' | 'single'; taskId?: string } };

export function useOpenTasks() {
  const { data } = useStore();
  const today = localDay();
  return data.tasks.filter((t) => t.status !== 'done' && t.date <= today).sort((a, b) => b.date.localeCompare(a.date));
}

export default function SessionSetup({ open, onOpenChange, initial }: Props) {
  const lab = useLab();
  const tasks = useOpenTasks();
  const [tech, setTech] = useState<'pomodoro' | 'single'>('pomodoro');
  const [taskId, setTaskId] = useState('');
  const [label, setLabel] = useState('');
  const [mins, setMins] = useState(String(lab.pomo.focus));

  useEffect(() => {
    if (!open) return;
    setTech(initial?.technique ?? 'pomodoro');
    setTaskId(initial?.taskId ?? '');
    setLabel('');
    setMins(String(lab.pomo.focus));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const task = tasks.find((t) => t.id === taskId);
  const n = Number(mins);
  const minsErr = !Number.isInteger(n) || n < 1 || n > 240 ? 'Enter 1–240 minutes' : null;
  const err = minsErr ?? (tech === 'single' && !task ? 'Choose a task to single-task on' : !task && !label.trim() ? 'Name what you’ll work on' : null);

  const start = () => {
    if (err) return;
    startTimer({ technique: tech, label: task?.title ?? label.trim(), taskId: task?.id, plannedMin: n, phase: 'focus' });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lab-theme sm:max-w-md">
        <DialogHeader><DialogTitle>Start a focus session</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <Segmented value={tech} onChange={setTech} options={[['pomodoro', 'Pomodoro'], ['single', 'Single-task']]} />
          <div className="space-y-1.5">
            <Label>Task from Daily Tasks {tech === 'pomodoro' && <span className="font-normal text-muted-foreground">(optional)</span>}</Label>
            {tasks.length ? (
              <Select value={taskId} onValueChange={setTaskId}>
                <SelectTrigger><SelectValue placeholder="Choose a task" /></SelectTrigger>
                <SelectContent>{tasks.map((t) => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}</SelectContent>
              </Select>
            ) : <p className="text-xs text-muted-foreground">No open tasks in Daily Tasks yet.</p>}
          </div>
          {!task && tech === 'pomodoro' && (
            <div className="space-y-1.5"><Label htmlFor="lab-label">Or describe it</Label>
              <Input id="lab-label" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} placeholder="e.g. Read chapter 4" /></div>
          )}
          <div className="space-y-1.5"><Label htmlFor="lab-mins">Duration (minutes)</Label>
            <Input id="lab-mins" type="number" min={1} max={240} value={mins} onChange={(e) => setMins(e.target.value)} />
            <div className="flex gap-1.5">{[15, 25, 45, 60].map((m) => <Button key={m} type="button" size="sm" variant="outline" className="h-7 rounded-full text-xs" onClick={() => setMins(String(m))}>{m}m</Button>)}</div>
          </div>
          {err && <p className="text-xs text-muted-foreground">{err}</p>}
          {task && <p className="text-[11px] text-muted-foreground">Time is saved on this task in Daily Tasks (counted once).</p>}
        </div>
        <DialogFooter><Button disabled={!!err || !!lab.active} onClick={start} className="w-full rounded-full">{lab.active ? 'A session is already running' : 'Begin'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
