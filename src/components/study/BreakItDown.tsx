import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import CheckList from './CheckList';
import { uid, type StudyDay } from '../../lib/studyStore';

type Props = { day: StudyDay; update: (fn: (d: StudyDay) => StudyDay) => void };

export default function BreakItDown({ day, update }: Props) {
  const [title, setTitle] = useState('');
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    update((d) => ({ ...d, breakdown: [...d.breakdown, { id: uid(), title: title.trim(), steps: [] }] }));
    setTitle('');
  };
  return (
    <div className="space-y-4">
      {day.breakdown.map((b) => {
        const done = b.steps.filter((s) => s.done).length;
        return (
          <div key={b.id} className="group">
            <div className="mb-1 flex items-center gap-2">
              <input value={b.title} onChange={(e) => update((d) => ({ ...d, breakdown: d.breakdown.map((x) => (x.id === b.id ? { ...x, title: e.target.value } : x)) }))}
                className="min-w-0 flex-1 bg-transparent font-hand text-xl font-semibold outline-none" aria-label="Goal title" />
              {b.steps.length > 0 && <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">{done}/{b.steps.length}</span>}
              <button type="button" aria-label="Delete group" onClick={() => update((d) => ({ ...d, breakdown: d.breakdown.filter((x) => x.id !== b.id) }))}
                className="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"><Trash2 className="h-3.5 w-3.5 text-muted-foreground" /></button>
            </div>
            <CheckList round items={b.steps} placeholder="Add a step"
              onChange={(steps) => update((d) => ({ ...d, breakdown: d.breakdown.map((x) => (x.id === b.id ? { ...x, steps } : x)) }))} />
          </div>
        );
      })}
      <form onSubmit={add} className="flex items-center gap-2 rounded border border-dashed border-foreground/25 px-2 py-1.5">
        <Plus className="h-4 w-4 text-muted-foreground" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Big task to break down (e.g. Chapter 5 Physics)" maxLength={80}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" />
      </form>
    </div>
  );
}
