import { useMemo, useState } from 'react';
import { addDays, addMonths, eachDayOfInterval, endOfMonth, format, startOfMonth, startOfWeek, subDays, subMonths } from 'date-fns';
import { Activity, ArrowDownRight, ArrowUpRight, HeartPulse } from 'lucide-react';
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLab, type Targets } from '../../lib/labStore';
import { useNow } from '../layout/LiveClock';

type Period = 'Daily' | 'Weekly' | 'Monthly';
type Metric = keyof Targets;
const metrics: { key: Metric; label: string; unit: string }[] = [
  { key: 'sleep', label: 'Sleep', unit: 'h' },
  { key: 'water', label: 'Water', unit: 'glasses' },
  { key: 'movement', label: 'Movement', unit: 'min' },
  { key: 'stretch', label: 'Stretch breaks', unit: 'breaks' },
  { key: 'meals', label: 'Balanced meals', unit: 'meals' },
];
const keyOf = (d: Date) => format(d, 'yyyy-MM-dd');
const dayList = (a: Date, b: Date) => eachDayOfInterval({ start: a, end: b }).map(keyOf);
const average = (values: number[]) => values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0;
const pretty = (n: number, metric: Metric) => `${Number(n.toFixed(1))}${metric === 'sleep' ? 'h' : metric === 'movement' ? ' min' : ''}`;

export default function BodyEnergyOverview() {
  const { wellness, targets } = useLab();
  const now = useNow(30_000);
  const today = keyOf(now);
  const [period, setPeriod] = useState<Period>('Weekly');
  const [metric, setMetric] = useState<Metric>('sleep');

  const current = useMemo(() => {
    if (period === 'Daily') return [today];
    if (period === 'Weekly') return dayList(startOfWeek(now, { weekStartsOn: 1 }), now);
    return dayList(startOfMonth(now), now);
  }, [period, today, now.getTime()]);
  const previous = useMemo(() => {
    if (period === 'Daily') return [keyOf(subDays(now, 1))];
    if (period === 'Weekly') {
      const start = subDays(startOfWeek(now, { weekStartsOn: 1 }), 7);
      return dayList(start, addDays(start, 6));
    }
    const start = startOfMonth(subMonths(now, 1));
    return dayList(start, endOfMonth(start));
  }, [period, today, now.getTime()]);

  const rows = useMemo(() => {
    return current.map((date, index) => {
      const entry = wellness[date];
      const previousDate = period === 'Daily' ? previous[0] : previous[Math.min(index, previous.length - 1)];
      const previousValue = wellness[previousDate]?.[metric];
      return {
        label: period === 'Daily' ? 'Today' : period === 'Weekly' ? format(new Date(date + 'T12:00:00'), 'EEE') : format(new Date(date + 'T12:00:00'), 'd'),
        value: entry?.[metric] ?? 0,
        previous: previousValue ?? 0,
        has: entry?.[metric] !== undefined,
        previousHas: previousValue !== undefined,
      };
    });
  }, [wellness, current, previous, metric, period]);

  const currentValues = current.map(k => wellness[k]?.[metric]).filter((v): v is number => v !== undefined);
  const previousValues = previous.map(k => wellness[k]?.[metric]).filter((v): v is number => v !== undefined);
  const currentAvg = average(currentValues);
  const previousAvg = average(previousValues);
  const delta = currentAvg - previousAvg;
  const selected = metrics.find(m => m.key === metric)!;
  const unitLabel = selected.unit;
  const hasAny = currentValues.length > 0 || previousValues.length > 0;

  return <section className="rounded-2xl border bg-card p-4 sm:p-5 space-y-4">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground"><HeartPulse className="h-4 w-4" /> Body & energy</div>
        <h2 className="mt-1 text-xl font-semibold">How your body is doing</h2>
        <p className="mt-1 text-sm text-muted-foreground">Compare your check-ins with previous days, weeks, and months.</p>
      </div>
      <div className="flex gap-2">
        <select aria-label="Body and energy period" value={period} onChange={e => setPeriod(e.target.value as Period)} className="h-9 rounded-lg border bg-background px-3 text-sm">
          {(['Daily', 'Weekly', 'Monthly'] as Period[]).map(p => <option key={p}>{p}</option>)}
        </select>
        <select aria-label="Body and energy metric" value={metric} onChange={e => setMetric(e.target.value as Metric)} className="h-9 max-w-40 rounded-lg border bg-background px-3 text-sm">
          {metrics.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
        </select>
      </div>
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Current {period.toLowerCase()} average</p><p className="mt-1 text-2xl font-semibold">{pretty(currentAvg, metric)}</p><p className="text-xs text-muted-foreground">{currentValues.length} logged day(s)</p></div>
      <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Previous {period.toLowerCase()} average</p><p className="mt-1 text-2xl font-semibold">{pretty(previousAvg, metric)}</p><p className="text-xs text-muted-foreground">{previousValues.length} logged day(s)</p></div>
      <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Change vs previous period</p><div className="mt-1 flex items-center gap-1 text-2xl font-semibold">{delta > 0 ? <ArrowUpRight className="h-5 w-5 text-emerald-500" /> : delta < 0 ? <ArrowDownRight className="h-5 w-5 text-rose-400" /> : null}{delta > 0 ? '+' : ''}{pretty(delta, metric)}</div><p className="text-xs text-muted-foreground">Based only on logged check-ins</p></div>
    </div>
    <div className="h-60">
      {hasAny ? <ResponsiveContainer width="100%" height="100%"><ComposedChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
        <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals />
        <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', fontSize: 12 }} formatter={(v: any) => [`${Number(v).toFixed(1)} ${unitLabel}`, metric]} />
        <Bar dataKey="value" name="Current period" fill="#a78bfa" radius={[4, 4, 0, 0]} maxBarSize={28} />
        <Line dataKey="previous" name="Previous period" stroke="#86a99b" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 2 }} connectNulls={false} />
      </ComposedChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center rounded-xl border border-dashed text-center text-sm text-muted-foreground">No body check-ins recorded yet. Add sleep, water, movement, stretch, or meal entries in Focus Lab → Body & Energy to start seeing comparisons.</div>}
    </div>
    <p className="text-xs text-muted-foreground">The graph uses your saved Body & Energy check-ins. Unlogged days are not treated as real measurements, and this is a personal wellness tracker—not a medical assessment.</p>
  </section>;
}
