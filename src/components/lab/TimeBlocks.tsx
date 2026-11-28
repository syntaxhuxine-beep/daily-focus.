import { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { AlertTriangle, Check, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { cn } from '@project/components/lib/utils';
import { LabCard, LabTitle } from './LabUI';
import { useStore } from '../../lib/store';
import { labId, localDay, setLab, startTimer, useLab, type TimeBlock } from '../../lib/labStore';

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const overlaps = (a: TimeBlock, b: TimeBlock) => a.id !== b.id && a.date === b.date && toMin(a.start) < toMin(b.end) && toMin(b.start) < toMin(a.end);

function BlockForm({ block, open, onOpenChange }: { block: TimeBlock | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data } = useStore();
  const lab = useLab();
  const [f, setF] = useState<TimeBlock>({ id: '', title: '', date: localDay(), start: '09:00', end: '10:00' });
  useEffect(() => { if (open) setF(block ?? { id: labId(), title: '', description: '', date: localDay(), start: '09:00', end: '10:00' }); }, [open, block]);
  const tasks = data.tasks.filter((t) => t.status !== 'done' || t.id === f.taskId);
  const err = !f.title.trim() ? 'Add a title' : toMin(f.end) <= toMin(f.start) ? 'End time must be after start' : null;
  const clash = lab.blocks.find((b) => overlaps(f, b));
  const save = () => {
    if (err) return;
    setLab((d) => ({ ...d, blocks: d.blocks.some((b) => b.id === f.id) ? d.blocks.map((b) => (b.id === f.id ? f : b)) : [...d.blocks, f] }));
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lab-theme sm:max-w-md">
        <DialogHeader><DialogTitle>{block ? 'Edit block' : 'New time block'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Title</Label><Input value={f.title} maxLength={80} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="space-y-1"><Label>Description</Label><Textarea rows={2} value={f.description ?? ''} maxLength={300} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1"><Label>Date</Label><Input type="date" value={f.date} onChange={(e) => e.target.value && setF({ ...f, date: e.target.value })} /></div>
            <div className="space-y-1"><Label>Start</Label><Input type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></div>
            <div className="space-y-1"><Label>End</Label><Input type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></div>
          </div>
          {tasks.length > 0 && (
            <div className="space-y-1"><Label>Link a Daily Task (optional)</Label>
              <Select value={f.taskId ?? 'none'} onValueChange={(v) => setF({ ...f, taskId: v === 'none' ? undefined : v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="none">No task</SelectItem>{tasks.map((t) => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}</SelectContent>
              </Select></div>
          )}
          {err && <p className="text-xs text-destructive">{err}</p>}
          {!err && clash && <p className="flex items-center gap-1.5 text-xs text-[hsl(30_70%_45%)]"><AlertTriangle className="h-3.5 w-3.5" />Overlaps “{clash.title}” ({clash.start}–{clash.end})</p>}
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button disabled={!!err} onClick={save}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ b, onEdit, clash }: { b: TimeBlock; onEdit: () => void; clash: boolean }) {
  const { active } = useLab();
  const { data } = useStore();
  const task = b.taskId ? data.tasks.find((t) => t.id === b.taskId) : undefined;
  return (
    <div className={cn('group flex items-start gap-3 rounded-xl border-l-2 bg-muted/40 px-3 py-2', b.done ? 'border-[hsl(var(--lab-sage))] opacity-60' : clash ? 'border-[hsl(30_70%_55%)]' : 'border-[hsl(var(--lab-lavender))]')}>
      <div className="w-24 shrink-0 pt-0.5 font-mono text-xs tabular-nums text-muted-foreground">{b.start}–{b.end}</div>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate text-sm font-medium', b.done && 'line-through')}>{b.title}</p>
        {(b.description || task) && <p className="truncate text-xs text-muted-foreground">{task ? `↳ ${task.title}` : ''}{task && b.description ? ' · ' : ''}{b.description}</p>}
        {clash && !b.done && <p className="flex items-center gap-1 text-[11px] text-[hsl(30_70%_45%)]"><AlertTriangle className="h-3 w-3" />Overlaps another block</p>}
      </div>
      <div className="flex shrink-0 gap-0.5">
        {!b.done && <button type="button" aria-label="Start block" disabled={!!active} className="rounded-full p-1.5 hover:bg-card disabled:opacity-40"
          onClick={() => startTimer({ technique: 'block', label: b.title, taskId: b.taskId, blockId: b.id, plannedMin: toMin(b.end) - toMin(b.start), phase: 'focus' })}><Play className="h-3.5 w-3.5" /></button>}
        <button type="button" aria-label={b.done ? 'Mark not done' : 'Mark done'} className="rounded-full p-1.5 hover:bg-card" onClick={() => setLab((d) => ({ ...d, blocks: d.blocks.map((x) => (x.id === b.id ? { ...x, done: !x.done } : x)) }))}><Check className="h-3.5 w-3.5" /></button>
        <button type="button" aria-label="Edit" className="rounded-full p-1.5 hover:bg-card" onClick={onEdit}><Pencil className="h-3.5 w-3.5" /></button>
        <button type="button" aria-label="Delete" className="rounded-full p-1.5 hover:bg-card" onClick={() => setLab((d) => ({ ...d, blocks: d.blocks.filter((x) => x.id !== b.id) }))}><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}

export default function TimeBlocks() {
  const { blocks } = useLab();
  const [edit, setEdit] = useState<{ open: boolean; block: TimeBlock | null }>({ open: false, block: null });
  const today = localDay();
  const sort = (a: TimeBlock, b: TimeBlock) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
  const todays = blocks.filter((b) => b.date === today).sort(sort);
  const upcoming = blocks.filter((b) => b.date > today && !b.done).sort(sort).slice(0, 8);
  const completed = blocks.filter((b) => b.done && b.date < today).sort(sort).reverse().slice(0, 5);
  const clash = (b: TimeBlock) => blocks.some((x) => overlaps(b, x));
  const row = (b: TimeBlock) => <Row key={b.id} b={b} clash={clash(b)} onEdit={() => setEdit({ open: true, block: b })} />;

  return (
    <LabCard>
      <LabTitle title="Time blocking" desc="Give each task its own slot in the day."
        action={<Button size="sm" variant="outline" className="rounded-full" onClick={() => setEdit({ open: true, block: null })}><Plus className="mr-1 h-3.5 w-3.5" />Block</Button>} />
      <p className="mb-2 text-xs font-medium text-muted-foreground">Today · {format(new Date(), 'EEE d MMM')}</p>
      <div className="space-y-1.5">{todays.length ? todays.map(row) : <p className="rounded-xl border border-dashed py-4 text-center text-xs text-muted-foreground">No blocks today.</p>}</div>
      {upcoming.length > 0 && <>
        <p className="mb-2 mt-4 text-xs font-medium text-muted-foreground">Upcoming</p>
        <div className="space-y-1.5">{upcoming.map((b) => <div key={b.id}><p className="mb-0.5 text-[11px] text-muted-foreground">{format(parseISO(b.date), 'EEE d MMM')}</p>{row(b)}</div>)}</div>
      </>}
      {completed.length > 0 && <>
        <p className="mb-2 mt-4 text-xs font-medium text-muted-foreground">Recently completed</p>
        <div className="space-y-1.5">{completed.map(row)}</div>
      </>}
      <BlockForm open={edit.open} block={edit.block} onOpenChange={(open) => setEdit((e) => ({ ...e, open }))} />
    </LabCard>
  );
}
