import { useState, type FormEvent } from 'react';
import { Check, Droplet, Pencil, Plus, X } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';
import { isChecked, uid, usePositivityItems, type StudyDay } from '../../lib/studyStore';

type Props = { day: StudyDay; update: (fn: (d: StudyDay) => StudyDay) => void };
const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
const row = 'rounded border border-foreground/15 planner-surface px-2 py-1.5';

export default function PositivityCheck({ day, update }: Props) {
  const { items, save } = usePositivityItems();
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState('');
  const p = day.positivity;
  const toggle = (id: string) => update((d) => ({ ...d, positivity: { ...d.positivity, checks: { ...d.positivity.checks, [id]: !isChecked(d, id) } } }));
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    save([...items, { id: uid(), label: label.trim() }]);
    setLabel('');
  };

  return (
    <div className="rounded-md border border-foreground/10 bg-card/80 p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-script text-2xl leading-none">positivity check</p>
        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs print:hidden" onClick={() => setEditing((e) => !e)}>
          {editing ? 'Done' : <><Pencil className="mr-1 h-3 w-3" />Edit</>}
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((it) => editing ? (
          <div key={it.id} className={cn(row, 'flex items-center gap-2')}>
            <input value={it.label} maxLength={30} aria-label="Check name"
              onChange={(e) => save(items.map((x) => (x.id === it.id ? { ...x, label: e.target.value } : x)))}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-semibold uppercase tracking-wider outline-none" />
            <button type="button" aria-label="Remove" onClick={() => save(items.filter((x) => x.id !== it.id))}><X className="h-3.5 w-3.5 text-muted-foreground" /></button>
          </div>
        ) : (
          <button key={it.id} type="button" onClick={() => toggle(it.id)}
            className={cn(row, 'flex w-full items-center justify-between text-left text-[11px] font-semibold uppercase tracking-wider')}>
            {it.label || 'Untitled'}
            <span className={cn('flex h-4 w-4 items-center justify-center rounded-sm border border-foreground/40', isChecked(day, it.id) && 'border-primary bg-primary text-primary-foreground')}>
              {isChecked(day, it.id) && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
          </button>
        ))}
        {editing && (
          <form onSubmit={add} className="flex items-center gap-2 rounded border border-dashed border-foreground/25 px-2 py-1.5">
            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="New check (e.g. Meditate)" maxLength={30}
              className="min-w-0 flex-1 bg-transparent text-xs outline-none" />
          </form>
        )}
        <div className={row}>
          <div className="mb-1 flex justify-between text-[11px] font-semibold uppercase tracking-wider"><span>Water</span><span className="tabular-nums">{p.water}/8</span></div>
          <div className="flex gap-0.5">
            {Array.from({ length: 8 }, (_, i) => (
              <button key={i} type="button" aria-label={`${i + 1} glasses`}
                onClick={() => update((d) => ({ ...d, positivity: { ...d.positivity, water: d.positivity.water === i + 1 ? i : i + 1 } }))}>
                <Droplet className={cn('h-5 w-5', i < p.water ? 'fill-chart-3 text-chart-3' : 'text-foreground/30')} />
              </button>
            ))}
          </div>
        </div>
        <div className={row}>
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider">Mood</div>
          <div className="flex justify-between">
            {MOODS.map((m, i) => (
              <button key={m} type="button" aria-label={`Mood ${i + 1}`} onClick={() => update((d) => ({ ...d, mood: d.mood === i + 1 ? undefined : i + 1 }))}
                className={cn('rounded-full p-0.5 text-lg transition', day.mood === i + 1 ? 'scale-110 bg-primary/20' : 'opacity-50 hover:opacity-100')}>{m}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
