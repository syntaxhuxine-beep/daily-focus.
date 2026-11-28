import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Play, Plus, Trash2, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { cn } from '@project/components/lib/utils';
import { LabCard, LabTitle } from './LabUI';
import TimeBlocks from './TimeBlocks';
import { useOpenTasks } from './SessionSetup';
import { useStore } from '../../lib/store';
import { labId, localDay, setLab, startTimer, useLab } from '../../lib/labStore';

function NumField({ label, value, onChange, max = 120 }: { label: string; value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">{label}
      <Input type="number" min={1} max={max} value={value} className="h-9"
        onChange={(e) => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= max) onChange(n); }} />
    </label>
  );
}

function Pomodoro() {
  const { pomo, active } = useLab();
  const set = (p: Partial<typeof pomo>) => setLab((d) => ({ ...d, pomo: { ...d.pomo, ...p } }));
  return (
    <LabCard>
      <LabTitle title="Pomodoro" desc={`Focus, then rest. Long break every ${pomo.longEvery} sessions.`}
        action={<button type="button" onClick={() => set({ sound: !pomo.sound })} aria-label="Toggle sound" className="rounded-full p-1.5 text-muted-foreground hover:bg-muted">
          {pomo.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</button>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <NumField label="Focus" value={pomo.focus} onChange={(focus) => set({ focus })} />
        <NumField label="Short break" value={pomo.short} onChange={(short) => set({ short })} />
        <NumField label="Long break" value={pomo.long} onChange={(long) => set({ long })} />
        <NumField label="Long every" value={pomo.longEvery} onChange={(longEvery) => set({ longEvery })} max={10} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1">{Array.from({ length: pomo.longEvery }, (_, i) => (
          <span key={i} className={cn('h-2 w-2 rounded-full transition-colors', i < pomo.cycle % pomo.longEvery ? 'bg-[hsl(var(--lab-lavender))]' : 'bg-muted')} />
        ))}</div>
        <Button className="rounded-full" disabled={!!active} onClick={() => startTimer({ technique: 'pomodoro', label: 'Pomodoro', plannedMin: pomo.focus, phase: 'focus' })}>
          <Play className="mr-1.5 h-4 w-4" />Start {pomo.focus}:00
        </Button>
      </div>
    </LabCard>
  );
}

function SingleTask() {
  const tasks = useOpenTasks();
  const { active } = useLab();
  const [mins, setMins] = useState(45);
  return (
    <LabCard>
      <LabTitle title="Single-tasking" desc="Pick one task. Everything else disappears until you end the session." />
      {tasks.length === 0 ? <p className="text-sm text-muted-foreground">No open tasks — add one in Daily Tasks or with the 2-minute list.</p> : (
        <>
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">Duration
            {[25, 45, 60, 90].map((m) => <button key={m} type="button" onClick={() => setMins(m)} className={cn('rounded-full px-2.5 py-1', mins === m ? 'bg-foreground text-background' : 'bg-muted')}>{m}m</button>)}
          </div>
          <div className="max-h-56 space-y-1 overflow-y-auto">
            {tasks.slice(0, 20).map((t) => (
              <button key={t.id} type="button" disabled={!!active} onClick={() => startTimer({ technique: 'single', label: t.title, taskId: t.id, plannedMin: mins, phase: 'focus' })}
                className="group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-muted disabled:opacity-50">
                <span className="truncate">{t.title}</span><Play className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </>
      )}
    </LabCard>
  );
}

function TwoMinute() {
  const { quick } = useLab();
  const { addTask } = useStore();
  const [text, setText] = useState('');
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLab((d) => ({ ...d, quick: [{ id: labId(), text: text.trim(), done: false, createdAt: new Date().toISOString() }, ...d.quick] }));
    setText('');
  };
  const upd = (fn: (q: typeof quick) => typeof quick) => setLab((d) => ({ ...d, quick: fn(d.quick) }));
  const open = quick.filter((q) => !q.done);
  const done = quick.filter((q) => q.done).slice(0, 8);
  return (
    <LabCard>
      <LabTitle title="The 2-minute rule" desc="If it takes under two minutes, do it now." />
      <form onSubmit={add} className="mb-3 flex gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Reply to message, file a note…" maxLength={100} className="h-9" />
        <Button type="submit" size="icon" className="h-9 w-9 shrink-0 rounded-full" disabled={!text.trim()} aria-label="Add"><Plus className="h-4 w-4" /></Button>
      </form>
      {open.length === 0 && done.length === 0 && <p className="py-2 text-center text-xs text-muted-foreground">No quick tasks yet.</p>}
      <div className="space-y-1">
        {open.map((q) => (
          <div key={q.id} className="group flex items-center gap-2 rounded-lg px-1 py-1">
            <button type="button" aria-label="Complete" onClick={() => upd((qs) => qs.map((x) => (x.id === q.id ? { ...x, done: true } : x)))}
              className="h-4 w-4 shrink-0 rounded-full border border-foreground/30 transition hover:border-[hsl(var(--lab-sage))] hover:bg-[hsl(var(--lab-sage)/0.2)]" />
            <span className="flex-1 truncate text-sm">{q.text}</span>
            <button type="button" title="Convert to Daily Task" aria-label="Convert to Daily Task" className="text-muted-foreground opacity-60 hover:opacity-100"
              onClick={() => { addTask(q.text, localDay()); upd((qs) => qs.filter((x) => x.id !== q.id)); toast.success('Moved to Daily Tasks'); }}><ArrowUpRight className="h-3.5 w-3.5" /></button>
            <button type="button" aria-label="Delete" className="text-muted-foreground opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => upd((qs) => qs.filter((x) => x.id !== q.id))}><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
      {done.length > 0 && (
        <div className="mt-3 border-t pt-2">
          <p className="mb-1 text-[11px] font-medium text-muted-foreground">Done</p>
          {done.map((q) => (
            <button key={q.id} type="button" onClick={() => upd((qs) => qs.map((x) => (x.id === q.id ? { ...x, done: false } : x)))} className="flex w-full items-center gap-2 px-1 py-0.5 text-left text-xs text-muted-foreground line-through">
              <Check className="h-3 w-3 text-[hsl(var(--lab-sage))]" />{q.text}
            </button>
          ))}
          <button type="button" className="mt-1 text-[11px] text-muted-foreground underline" onClick={() => upd((qs) => qs.filter((x) => !x.done))}>Clear done</button>
        </div>
      )}
    </LabCard>
  );
}

export default function FocusSessions() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Pomodoro />
      <SingleTask />
      <div className="lg:col-span-2"><TimeBlocks /></div>
      <TwoMinute />
    </div>
  );
}
