import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Sparkles, X } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { cn } from '@project/components/lib/utils';
import { LabCard, LabTitle } from './LabUI';
import { labId, localDay, setLab, useLab } from '../../lib/labStore';

export default function EnvChecklist({ onStart }: { onStart: () => void }) {
  const { checklist, checked } = useLab();
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState('');
  const [ready, setReady] = useState(false);
  const today = localDay();
  const ids = checked.date === today ? checked.ids : [];
  const required = checklist.filter((c) => c.required);
  const allDone = required.every((c) => ids.includes(c.id));
  const done = checklist.filter((c) => ids.includes(c.id)).length;

  const toggle = (id: string) => setLab((d) => {
    const cur = d.checked.date === today ? d.checked.ids : [];
    return { ...d, checked: { date: today, ids: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } };
  });
  const setList = (fn: (l: typeof checklist) => typeof checklist) => setLab((d) => ({ ...d, checklist: fn(d.checklist) }));
  const move = (i: number, dir: -1 | 1) => setList((l) => { const n = [...l]; const j = i + dir; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const add = (e: FormEvent) => { e.preventDefault(); if (!text.trim()) return; setList((l) => [...l, { id: labId(), label: text.trim(), required: true }]); setText(''); };

  return (
    <div className="mx-auto max-w-xl">
      <LabCard>
        <LabTitle title="Environment reset" desc="A quick pre-focus check. Optional — you can always skip it."
          action={<Button size="sm" variant="ghost" className="rounded-full" onClick={() => setEdit((e) => !e)}>{edit ? 'Done' : <><Pencil className="mr-1 h-3.5 w-3.5" />Edit</>}</Button>} />
        <div className="mb-4 h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-[hsl(var(--lab-sage))] transition-all duration-500" style={{ width: `${checklist.length ? (done / checklist.length) * 100 : 0}%` }} />
        </div>
        <div className="space-y-1">
          {checklist.map((c, i) => edit ? (
            <div key={c.id} className="flex items-center gap-1.5 rounded-lg bg-muted/50 px-2 py-1">
              <input value={c.label} maxLength={60} onChange={(e) => setList((l) => l.map((x) => (x.id === c.id ? { ...x, label: e.target.value } : x)))} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              <button type="button" onClick={() => setList((l) => l.map((x) => (x.id === c.id ? { ...x, required: !x.required } : x)))}
                className={cn('rounded-full px-2 py-0.5 text-[10px]', c.required ? 'bg-[hsl(var(--lab-lavender)/0.2)]' : 'text-muted-foreground')}>{c.required ? 'Required' : 'Optional'}</button>
              <button type="button" aria-label="Move up" onClick={() => move(i, -1)}><ArrowUp className="h-3.5 w-3.5 text-muted-foreground" /></button>
              <button type="button" aria-label="Move down" onClick={() => move(i, 1)}><ArrowDown className="h-3.5 w-3.5 text-muted-foreground" /></button>
              <button type="button" aria-label="Remove" onClick={() => setList((l) => l.filter((x) => x.id !== c.id))}><X className="h-3.5 w-3.5 text-muted-foreground" /></button>
            </div>
          ) : (
            <button key={c.id} type="button" onClick={() => toggle(c.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-muted/60">
              <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors', ids.includes(c.id) ? 'border-[hsl(var(--lab-sage))] bg-[hsl(var(--lab-sage))] text-white' : 'border-foreground/25')}>
                {ids.includes(c.id) && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className={cn('flex-1 text-sm', ids.includes(c.id) && 'text-muted-foreground line-through')}>{c.label}</span>
              {!c.required && <span className="text-[10px] text-muted-foreground">optional</span>}
            </button>
          ))}
          {edit && (
            <form onSubmit={add} className="flex gap-2 pt-1"><Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add an item" className="h-8" maxLength={60} />
              <Button type="submit" size="icon" className="h-8 w-8 shrink-0 rounded-full" aria-label="Add"><Plus className="h-4 w-4" /></Button></form>
          )}
        </div>
        <AnimatePresence>
          {ready && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex items-center gap-2 rounded-xl bg-[hsl(var(--lab-sage)/0.12)] px-3 py-2 text-sm">
              <Sparkles className="h-4 w-4 text-[hsl(var(--lab-sage))]" />Workspace ready. Your space is set for deep work.
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-5 flex items-center justify-between gap-2">
          <button type="button" className="text-xs text-muted-foreground underline" onClick={onStart}>Skip and start</button>
          {ready ? <Button className="rounded-full" onClick={onStart}>Start focus session</Button>
            : <Button className="rounded-full" disabled={!allDone} onClick={() => setReady(true)}>Workspace ready</Button>}
        </div>
      </LabCard>
    </div>
  );
}
