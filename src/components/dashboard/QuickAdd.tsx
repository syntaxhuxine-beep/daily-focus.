import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';

export default function QuickAdd({ placeholder, onAdd }: { placeholder: string; onAdd: (value: string) => void }) {
  const [value, setValue] = useState('');
  const trimmed = value.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onAdd(trimmed.slice(0, 120));
    setValue('');
  };

  return (
    <form onSubmit={submit} className="mb-3 flex gap-2">
      <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} className="h-9" maxLength={120} />
      <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={!trimmed} aria-label="Add">
        <Plus className="h-4 w-4" />
      </Button>
    </form>
  );
}
