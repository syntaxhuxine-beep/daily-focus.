import { useEffect, useState, type FormEvent } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { Button } from '@project/components/ui/button';
import { useStore, type Habit } from '../../lib/store';

type Props = { open: boolean; onOpenChange: (o: boolean) => void; habit?: Habit | null };

export default function HabitDialog({ open, onOpenChange, habit }: Props) {
  const { data, addHabit, updateHabit } = useStore();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState(false);
  const [goal, setGoal] = useState('');
  const goalNum = goal.trim() ? Number(goal) : undefined;
  const goalError = goalNum !== undefined && (!Number.isInteger(goalNum) || goalNum < 1 || goalNum > 31) ? 'Goal must be 1–31 days' : null;

  useEffect(() => {
    if (!open) return;
    setName(habit?.name ?? '');
    setCategory(habit?.category ?? '');
    setNotes(habit?.notes ?? '');
    setGoal(habit?.goal ? String(habit.goal) : '');
    setTouched(false);
  }, [open, habit]);

  const error = !name.trim() ? 'Give your habit a name' : name.trim().length > 60 ? 'Keep it under 60 characters' : null;
  const categories = [...new Set(data.habits.map((h) => h.category).filter(Boolean))] as string[];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (error || goalError) return;
    const input = { name: name.trim(), category: category.trim() || undefined, notes: notes.trim() || undefined, goal: goalNum };
    habit ? updateHabit(habit.id, input) : addHabit(input);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{habit ? 'Edit habit' : 'New habit'}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="habit-name">Name</Label>
            <Input id="habit-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)} placeholder="e.g. Read 20 pages" />
            {touched && error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="habit-cat">Category <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Input id="habit-cat" list="habit-cats" value={category} maxLength={30} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Health, Study" />
            <datalist id="habit-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="habit-goal">Monthly goal (days) <span className="font-normal text-muted-foreground">(blank = every day)</span></Label>
            <Input id="habit-goal" type="number" min={1} max={31} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. 20" />
            {goalError && <p className="text-xs text-destructive">{goalError}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="habit-notes">Notes <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Textarea id="habit-notes" rows={3} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Why it matters, target, cues…" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={(touched && !!error) || !!goalError}>{habit ? 'Save changes' : 'Add habit'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
