import { useState, type FormEvent } from 'react';
import { Plus, Tags, Trash2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import EditableText from './EditableText';
import { CATEGORY_COLORS, useStore } from '../../lib/store';

export default function CategoryManager() {
  const { data, addCategory, updateCategory, deleteCategory } = useStore();
  const [name, setName] = useState('');

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory(name.trim().slice(0, 40), CATEGORY_COLORS[data.taskCategories.length % CATEGORY_COLORS.length]);
    setName('');
  };
  const cycle = (id: string, color: string) =>
    updateCategory(id, { color: CATEGORY_COLORS[(CATEGORY_COLORS.indexOf(color) + 1) % CATEGORY_COLORS.length] });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-9"><Tags className="mr-1.5 h-4 w-4" />Categories</Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-3">
        <p className="mb-2 text-xs text-muted-foreground">Click a dot to change its colour, a name to rename it.</p>
        <ul className="max-h-64 space-y-1 overflow-y-auto">
          {data.taskCategories.map((c) => (
            <li key={c.id} className="group flex items-center gap-2">
              <button type="button" aria-label="Change colour" onClick={() => cycle(c.id, c.color)}
                className="h-4 w-4 shrink-0 rounded-full ring-offset-2 hover:ring-2 hover:ring-ring" style={{ backgroundColor: `hsl(var(--${c.color}))` }} />
              <div className="min-w-0 flex-1 text-sm">
                <EditableText value={c.name} required placeholder="Category" onSave={(v) => updateCategory(c.id, { name: v })} />
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 opacity-60 hover:opacity-100" aria-label={`Delete ${c.name}`} onClick={() => deleteCategory(c.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
          {data.taskCategories.length === 0 && <li className="py-2 text-center text-xs text-muted-foreground">No categories yet</li>}
        </ul>
        <form onSubmit={add} className="mt-3 flex gap-2 border-t pt-3">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category" className="h-9" maxLength={40} />
          <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={!name.trim()} aria-label="Add category"><Plus className="h-4 w-4" /></Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
