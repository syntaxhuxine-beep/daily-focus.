import { useState, type FormEvent } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { uid, type CheckItem } from '../../lib/studyStore';

type Props = { items: CheckItem[]; onChange: (items: CheckItem[]) => void; placeholder: string; round?: boolean; max?: number };

export default function CheckList({ items, onChange, placeholder, round, max }: Props) {
  const [text, setText] = useState('');
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onChange([...items, { id: uid(), text: text.trim(), done: false }]);
    setText('');
  };
  const set = (id: string, patch: Partial<CheckItem>) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const full = max !== undefined && items.length >= max;
  return (
    <div className="space-y-1">
      {items.map((i) => (
        <div key={i.id} className="group flex items-center gap-2 border-b border-foreground/10 py-0.5">
          <button type="button" onClick={() => set(i.id, { done: !i.done })} aria-label={i.done ? 'Mark not done' : 'Mark done'}
            className={cn('flex h-4 w-4 shrink-0 items-center justify-center border border-foreground/40', round ? 'rounded-full' : 'rounded-sm', i.done && 'border-primary bg-primary text-primary-foreground')}>
            {i.done && <Check className="h-3 w-3" strokeWidth={3} />}
          </button>
          <input value={i.text} onChange={(e) => set(i.id, { text: e.target.value })} onBlur={(e) => !e.target.value.trim() && onChange(items.filter((x) => x.id !== i.id))}
            className={cn('min-w-0 flex-1 bg-transparent text-sm outline-none', i.done && 'text-muted-foreground line-through')} />
          <button type="button" onClick={() => onChange(items.filter((x) => x.id !== i.id))} aria-label="Remove" className="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100">
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      ))}
      {!full && (
        <form onSubmit={add} className="flex items-center gap-2 py-0.5">
          <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={140}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" />
        </form>
      )}
    </div>
  );
}
