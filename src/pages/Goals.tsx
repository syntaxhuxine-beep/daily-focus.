import { useState, type FormEvent } from 'react';
import { Flag, Plus, Sparkles, Target, Trophy, AlarmClock } from 'lucide-react';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { cn } from '@project/components/lib/utils';
import GoalCard from '../components/goals/GoalCard';
import NlpGuide from '../components/goals/NlpGuide';
import EmptyState from '../components/dashboard/EmptyState';
import { goalPct, newGoal, useGoals } from '../lib/goalStore';

const CATS = ['Study', 'Health', 'Career', 'Personal', 'Finance'];
const QUOTE_TIPS = [
  'Write your “why” — it’s what keeps you going when motivation fades.',
  'Break big goals into milestones so progress feels real every week.',
  'Plan for obstacles with if-then plans before they happen.',
  'Link daily habits — goals are reached through systems, not willpower.',
];

export default function Goals() {
  const { goals, add, update, remove } = useGoals();
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState('Study');
  const [deadline, setDeadline] = useState('');
  const active = goals.filter((g) => g.status === 'active');
  const list = goals.filter((g) => g.status === tab);
  const avg = active.length ? Math.round(active.reduce((a, g) => a + goalPct(g), 0) / active.length) : 0;
  const soon = active.filter((g) => g.deadline && differenceInCalendarDays(parseISO(g.deadline), new Date()) <= 7).length;
  const tip = QUOTE_TIPS[new Date().getDate() % QUOTE_TIPS.length];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    add(newGoal(title.trim(), cat, deadline || undefined));
    setTitle(''); setDeadline(''); setTab('active');
  };

  const stats = [
    [Target, 'Active goals', active.length], [Trophy, 'Achieved', goals.length - active.length],
    [Flag, 'Avg. progress', `${avg}%`], [AlarmClock, 'Due in 7 days', soon],
  ] as const;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">Goal Planner</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Set it. Plan it. Reach it.</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([Icon, l, v]) => (
          <div key={l} className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Icon className="h-4 w-4 text-primary" />{l}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">{v}</div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-dashed bg-muted/30 px-4 py-3 text-sm">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span><strong>Tip:</strong> {tip}</span>
      </div>

      <NlpGuide />

      <form onSubmit={submit} className="flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm sm:flex-row">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New goal — e.g. Score 90% in finals" maxLength={100} className="flex-1" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 rounded-md border bg-background px-2 text-sm" aria-label="Category">
          {CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="h-10 rounded-md border bg-background px-2 text-sm" aria-label="Deadline" />
        <Button type="submit" disabled={!title.trim()}><Plus className="mr-1 h-4 w-4" />Add goal</Button>
      </form>

      <div className="flex gap-1 border-b">
        {(['active', 'done'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={cn('-mb-px border-b-2 px-3 pb-2 text-sm font-medium', tab === t ? 'border-primary' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            {t === 'active' ? `In progress (${active.length})` : `Achieved (${goals.length - active.length})`}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border bg-card p-8">
          <EmptyState icon={tab === 'active' ? Target : Trophy} title={tab === 'active' ? 'No goals yet' : 'Nothing achieved yet'}
            text={tab === 'active' ? 'Add your first goal above, then fill in your why, habits, milestones and reward.' : 'Mark a goal as achieved and it will show up here.'} />
        </div>
      ) : (
        <div className="space-y-5">{list.map((g) => <GoalCard key={g.id} goal={g} update={(p) => update(g.id, p)} remove={() => remove(g.id)} />)}</div>
      )}
    </div>
  );
}
