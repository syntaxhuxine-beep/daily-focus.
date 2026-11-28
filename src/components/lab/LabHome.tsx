import { useMemo } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { Brain, ChevronRight, HeartPulse, Play, Sofa, Timer, type LucideIcon } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { LabCard } from './LabUI';
import { labSeries, labToday } from '../../lib/labStats';
import { useLab } from '../../lib/labStore';

export type Panel = 'sessions' | 'mind' | 'environment' | 'body' | 'history';
const CATS: { id: Panel; title: string; desc: string; icon: LucideIcon; tone: string }[] = [
  { id: 'sessions', title: 'Focus Sessions', desc: 'Pomodoro, time blocks, single-tasking, 2-minute rule', icon: Timer, tone: '--lab-lavender' },
  { id: 'mind', title: 'Mind & Attention', desc: 'Mindfulness, breathing, visual focus, gaze anchoring', icon: Brain, tone: '--lab-blue' },
  { id: 'environment', title: 'Environment Reset', desc: 'A calm pre-focus checklist', icon: Sofa, tone: '--lab-sage' },
  { id: 'body', title: 'Body & Energy', desc: 'Sleep, water, movement and meals', icon: HeartPulse, tone: '--lab-lavender' },
];

export default function LabHome({ onOpen, onStart }: { onOpen: (p: Panel) => void; onStart: () => void }) {
  const { sessions } = useLab();
  const t = useMemo(() => labToday(sessions), [sessions]);
  const week = useMemo(() => labSeries(sessions, 7), [sessions]);
  const hasData = sessions.length > 0;
  const stats: [string, string | number][] = [['Focused today', `${t.minutes} min`], ['Sessions', t.completed], ['Streak', `${t.streak}d`], ['Techniques', t.techniques]];

  return (
    <div className="space-y-6">
      <LabCard className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{format(new Date(), 'EEEE, d MMMM')}</p>
          {hasData ? (
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map(([l, v]) => <div key={l}><p className="text-2xl font-semibold tabular-nums">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>)}
            </div>
          ) : <p className="mt-3 max-w-sm text-sm text-muted-foreground">No sessions yet. Your daily summary will appear after your first focus session.</p>}
          <Button className="mt-5 rounded-full" onClick={onStart}><Play className="mr-1.5 h-4 w-4" />Start a focus session</Button>
        </div>
        <div className="h-28 md:h-auto">
          {hasData ? (
            <ResponsiveContainer>
              <BarChart data={week} margin={{ top: 4, left: 0, right: 0, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} formatter={(v) => [`${v} min`, 'Focus']} />
                <Bar dataKey="minutes" fill="hsl(var(--lab-lavender))" radius={[4, 4, 4, 4]} maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex h-full items-center justify-center rounded-xl border border-dashed text-xs text-muted-foreground">Weekly graph</div>}
        </div>
      </LabCard>

      <div className="grid gap-4 sm:grid-cols-2">
        {CATS.map((c, i) => (
          <motion.button key={c.id} type="button" onClick={() => onOpen(c.id)}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="group flex items-center gap-4 rounded-2xl border border-foreground/[0.07] bg-card p-5 text-left shadow-[0_1px_3px_hsl(0_0%_0%/0.04)] transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `hsl(var(${c.tone}) / 0.15)`, color: `hsl(var(${c.tone}))` }}><c.icon className="h-5 w-5" /></span>
            <span className="flex-1"><span className="block font-semibold">{c.title}</span><span className="block text-xs text-muted-foreground">{c.desc}</span></span>
            <ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5" />
          </motion.button>
        ))}
      </div>
      <button type="button" onClick={() => onOpen('history')} className="mx-auto block text-sm text-muted-foreground underline-offset-4 hover:underline">View focus history →</button>
    </div>
  );
}
