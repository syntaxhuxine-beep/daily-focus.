import { useMemo, useState } from 'react';
import { format, parseISO, subDays } from 'date-fns';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BookOpen, Clock, Flame, Target } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { dayKey } from '../../lib/store';
import { dayProgress, emptyDay, isChecked, usePositivityItems, type StudyDay } from '../../lib/studyStore';

const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
const card = 'rounded-xl border bg-card p-4 shadow-sm';
const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : 0);
const used = (d?: StudyDay) => !!d && (d.studyMinutes > 0 || d.priorities.length > 0 || d.breakdown.length > 0 || !!d.highlight || Object.values(d.schedule ?? {}).some(Boolean));

export default function StudyTracker({ all, onOpen }: { all: Record<string, StudyDay>; onOpen: (k: string) => void }) {
  const [range, setRange] = useState(7);
  const { items } = usePositivityItems();
  const s = useMemo(() => {
    const days = Array.from({ length: range }, (_, i) => {
      const key = dayKey(subDays(new Date(), range - 1 - i));
      const d = { ...emptyDay(), ...all[key] };
      const p = dayProgress(d);
      return { key, d, label: format(parseISO(key), range > 7 ? 'd' : 'EEE'), minutes: d.studyMinutes, completion: p.total ? pct(p.done, p.total) : null, mood: d.mood ?? null, used: used(all[key]) };
    });
    let streak = 0;
    for (let i = 0; ; i++) {
      const k = dayKey(subDays(new Date(), i));
      if ((all[k]?.studyMinutes ?? 0) > 0) streak++; else if (i > 0) break;
      if (i > 3650) break;
    }
    const total = days.reduce((a, x) => a + x.minutes, 0);
    const active = days.filter((x) => x.used);
    const comp = days.filter((x) => x.completion !== null);
    return {
      days, total, streak,
      avg: Math.round(total / range),
      planned: active.length,
      completion: comp.length ? Math.round(comp.reduce((a, x) => a + x.completion!, 0) / comp.length) : 0,
      checks: [...items.map((it) => ({ label: it.label, rate: pct(active.filter((x) => isChecked(x.d, it.id)).length, active.length) })),
        { label: 'Water (8 glasses)', rate: pct(active.filter((x) => x.d.positivity.water >= 8).length, active.length) }],
    };
  }, [all, range, items]);

  const kpis = [
    [Clock, 'Study time', `${Math.floor(s.total / 60)}h ${s.total % 60}m`], [BookOpen, 'Daily average', `${s.avg} min`],
    [Flame, 'Study streak', `${s.streak} day${s.streak === 1 ? '' : 's'}`], [Target, 'Avg. completion', `${s.completion}%`],
  ] as const;
  const axis = { tick: { fontSize: 10 }, tickLine: false, axisLine: false } as const;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{s.planned} of {range} days planned</p>
        <div className="flex gap-1 rounded-lg border bg-card p-0.5">
          {[7, 30].map((r) => <Button key={r} size="sm" variant={range === r ? 'default' : 'ghost'} className="h-7 text-xs" onClick={() => setRange(r)}>Last {r} days</Button>)}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([Icon, l, v]) => (
          <div key={l} className={card}>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Icon className="h-4 w-4 text-primary" />{l}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">{v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}>
          <h3 className="mb-2 text-sm font-semibold">Study minutes per day</h3>
          <div className="h-56"><ResponsiveContainer>
            <BarChart data={s.days} margin={{ left: -20, right: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" {...axis} /><YAxis allowDecimals={false} {...axis} />
              <Tooltip formatter={(v) => [`${v} min`, 'Studied']} />
              <Bar dataKey="minutes" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer></div>
        </div>
        <div className={card}>
          <h3 className="mb-2 text-sm font-semibold">Plan completion & mood</h3>
          <div className="h-56"><ResponsiveContainer>
            <LineChart data={s.days} margin={{ left: -20, right: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" {...axis} />
              <YAxis yAxisId="c" domain={[0, 100]} unit="%" {...axis} />
              <YAxis yAxisId="m" orientation="right" domain={[1, 5]} hide />
              <Tooltip formatter={(v, n) => (n === 'Mood' ? [MOODS[Number(v) - 1], n] : [`${v}%`, n])} />
              <Line yAxisId="c" dataKey="completion" name="Completion" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={{ r: 3 }} connectNulls />
              <Line yAxisId="m" dataKey="mood" name="Mood" stroke="hsl(var(--chart-2))" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 3 }} connectNulls />
            </LineChart>
          </ResponsiveContainer></div>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <div className={card}>
          <h3 className="mb-3 text-sm font-semibold">Positivity check rates</h3>
          <div className="space-y-2.5">
            {s.checks.map((c) => (
              <div key={c.label}>
                <div className="mb-1 flex justify-between text-xs"><span>{c.label}</span><span className="font-semibold tabular-nums">{c.rate}%</span></div>
                <div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-chart-4" style={{ width: `${c.rate}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className={`${card} overflow-x-auto`}>
          <h3 className="mb-2 text-sm font-semibold">Day log</h3>
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Highlight</TableHead><TableHead className="text-right">Study</TableHead><TableHead className="text-right">Done</TableHead><TableHead className="text-center">Mood</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...s.days].reverse().filter((x) => x.used).map((x) => {
                const p = dayProgress(x.d);
                return (
                  <TableRow key={x.key} className="cursor-pointer" onClick={() => onOpen(x.key)}>
                    <TableCell className="whitespace-nowrap text-xs">{format(parseISO(x.key), 'EEE, d MMM')}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs">{x.d.highlight || <span className="text-muted-foreground">—</span>}</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{x.minutes} min</TableCell>
                    <TableCell className="text-right text-xs tabular-nums">{p.done}/{p.total}</TableCell>
                    <TableCell className="text-center">{x.mood ? MOODS[x.mood - 1] : ''}</TableCell>
                  </TableRow>
                );
              })}
              {s.planned === 0 && <TableRow><TableCell colSpan={5} className="py-6 text-center text-xs text-muted-foreground">No planner days in this range yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
