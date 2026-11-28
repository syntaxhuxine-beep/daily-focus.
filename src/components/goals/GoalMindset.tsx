import { Ear, Flame, Hand, Lightbulb, Plus, X } from 'lucide-react';
import { uid } from '../../lib/studyStore';
import type { Goal } from '../../lib/goalStore';

type Props = { goal: Goal; update: (p: Partial<Goal>) => void };

const STEPS = [
  { key: 'outcome', icon: Ear, title: 'Create outcome', hint: 'Describe it positively — what will you see, hear and feel when it’s done?', color: '48 85% 50%' },
  { key: 'anchor', icon: Hand, title: 'Anchor state', hint: 'A physical or verbal cue that switches you into focus (e.g. “Fist clench + ‘Let’s go’”).', color: '25 80% 52%' },
  { key: 'reframe', icon: Lightbulb, title: 'Reframe challenges', hint: 'Plan for setbacks: “If ___ happens, then I will ___.”', color: '4 72% 58%' },
  { key: 'emotion', icon: Flame, title: 'Visualize emotion', hint: 'Picture the moment of success. How does it feel? Read this when motivation drops.', color: '320 60% 58%' },
] as const;

export default function GoalMindset({ goal, update }: Props) {
  const setIf = (id: string, patch: { obstacle?: string; plan?: string }) => update({ ifThen: goal.ifThen.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  return (
    <div className="space-y-2">
      {STEPS.map((s, i) => (
        <div key={s.key} className="flex gap-3" style={{ marginLeft: `${i * 4}%` }}>
          <div className="flex w-9 shrink-0 flex-col items-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ background: `hsl(${s.color})` }}><s.icon className="h-4 w-4" /></span>
            {i < 3 && <span className="w-px flex-1" style={{ background: `hsl(${s.color} / .4)` }} />}
          </div>
          <div className="flex-1 rounded-lg border-l-4 bg-muted/40 p-3" style={{ borderColor: `hsl(${s.color})` }}>
            <p className="text-sm font-semibold" style={{ color: `hsl(${s.color})` }}>{i + 1}. {s.title}</p>
            <p className="mb-1.5 text-xs text-muted-foreground">{s.hint}</p>
            {s.key === 'reframe' ? (
              <div className="space-y-1.5">
                {goal.ifThen.map((x) => (
                  <div key={x.id} className="group flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="text-xs font-semibold">If</span>
                    <input value={x.obstacle} onChange={(e) => setIf(x.id, { obstacle: e.target.value })} placeholder="I feel too tired" className="min-w-[120px] flex-1 border-b bg-transparent outline-none" />
                    <span className="text-xs font-semibold">then</span>
                    <input value={x.plan} onChange={(e) => setIf(x.id, { plan: e.target.value })} placeholder="I’ll do just 10 minutes" className="min-w-[120px] flex-1 border-b bg-transparent outline-none" />
                    <button type="button" aria-label="Remove" onClick={() => update({ ifThen: goal.ifThen.filter((y) => y.id !== x.id) })}><X className="h-3.5 w-3.5 text-muted-foreground" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => update({ ifThen: [...goal.ifThen, { id: uid(), obstacle: '', plan: '' }] })}
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"><Plus className="h-3.5 w-3.5" />Add if-then plan</button>
              </div>
            ) : (
              <textarea rows={2} value={goal[s.key]} onChange={(e) => update({ [s.key]: e.target.value })} maxLength={400}
                className="w-full resize-none rounded border bg-card px-2 py-1 text-sm outline-none focus:border-primary" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
