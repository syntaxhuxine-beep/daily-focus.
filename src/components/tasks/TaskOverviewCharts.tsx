import { useMemo } from 'react';
import { addDays, endOfWeek, format, parseISO, startOfWeek, subDays } from 'date-fns';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Ring from '../Ring';
import { dayKey, useStore, type Task } from '../../lib/store';
import { taskState } from '../../lib/taskUtils';

export const panel = 'rounded-xl border bg-card p-4 shadow-sm';
const pct = (n: number, t: number) => (t ? Math.round((n / t) * 100) : 0);
export const isProgress = (t: Task) => t.status !== 'done' && (t.status === 'in_progress' || ['running', 'paused'].includes(taskState(t)));
const C = (v: string) => `hsl(var(${v}))`;

function Donut({ title, data }: { title: string; data: { name: string; value: number; color: string }[] }) {
  const rows = data.filter((d) => d.value > 0);
  return (
    <div className={panel}>
      <h3 className="text-center text-xs font-bold uppercase tracking-wider">{title}</h3>
      <div className="h-44">
        {rows.length === 0 ? <p className="pt-16 text-center text-xs text-muted-foreground">No tasks yet</p> : (
          <ResponsiveContainer>
            <PieChart>
              <Pie data={rows} dataKey="value" nameKey="name" innerRadius="48%" outerRadius="80%" paddingAngle={2} stroke="none">
                {rows.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function useTaskMetrics(now: Date) {
  const { data } = useStore();
  return useMemo(() => {
    const tasks = data.tasks;
    const today = dayKey(now);
    const tomorrow = dayKey(addDays(now, 1));
    const wkS = dayKey(startOfWeek(now, { weekStartsOn: 1 }));
    const wkE = dayKey(endOfWeek(now, { weekStartsOn: 1 }));
    const nwS = dayKey(addDays(parseISO(wkS), 7));
    const nwE = dayKey(addDays(parseISO(wkE), 7));
    const open = tasks.filter((t) => t.status !== 'done');
    const done = tasks.length - open.length;
    const prog = tasks.filter(isProgress).length;
    const week = tasks.filter((t) => t.date >= wkS && t.date <= wkE);
    return {
      tasks, today, tomorrow, done, prog,
      todo: open.length - prog,
      total: tasks.length,
      completion: pct(done, tasks.length),
      dueToday: open.filter((t) => t.date === today),
      dueTomorrow: open.filter((t) => t.date === tomorrow),
      overdue: open.filter((t) => t.date < today),
      dueWeek: open.filter((t) => t.date >= today && t.date <= wkE).length,
      dueNextWeek: open.filter((t) => t.date >= nwS && t.date <= nwE).length,
      upcoming: open.filter((t) => t.date > today && t.date <= dayKey(addDays(now, 7))).sort((a, b) => a.date.localeCompare(b.date)),
      weekPct: pct(week.filter((t) => t.status === 'done').length, week.length),
    };
  }, [data.tasks, now]);
}

export function TaskKpis({ m }: { m: ReturnType<typeof useTaskMetrics> }) {
  const k: [string, string | number, string][] = [
    ['Total tasks', m.total, '--chart-3'], ['Overall completion', `${m.completion}%`, '--chart-1'], ['Completed', m.done, '--chart-1'],
    ['In progress', m.prog, '--chart-5'], ['To do', m.todo, '--chart-2'], ['Due today', m.dueToday.length, '--chart-3'],
    ['Overdue', m.overdue.length, '--chart-4'], ['Due this week', m.dueWeek, '--chart-2'], ['Due next week', m.dueNextWeek, '--chart-5'],
  ];
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-9">
      {k.map(([l, v, c]) => (
        <div key={l} className="overflow-hidden rounded-lg border bg-card text-center shadow-sm">
          <div className="py-2 text-xl font-bold tabular-nums">{v}</div>
          <div className="px-1 py-1 text-[10px] font-semibold uppercase tracking-wide" style={{ background: `hsl(var(${c}) / 0.2)` }}>{l}</div>
        </div>
      ))}
    </div>
  );
}

export function TaskCharts({ m, now }: { m: ReturnType<typeof useTaskMetrics>; now: Date }) {
  const { data } = useStore();
  const cats = [...data.taskCategories.map((c) => ({ id: c.id as string | undefined, name: c.name, color: `hsl(var(--${c.color}))` })), { id: undefined, name: 'Uncategorised', color: C('--muted-foreground') }];
  const catOf = (t: Task) => (data.taskCategories.some((c) => c.id === t.categoryId) ? t.categoryId : undefined);
  const status = [
    { name: 'Completed', value: m.done, color: C('--chart-1') },
    { name: 'In progress', value: m.prog, color: C('--chart-5') },
    { name: 'To do', value: m.todo, color: C('--chart-3') },
  ];
  const category = cats.map((c) => ({ name: c.name, value: m.tasks.filter((t) => catOf(t) === c.id).length, color: c.color }));
  const PRI = [['high', 'High', '--chart-4'], ['medium', 'Medium', '--chart-2'], ['low', 'Low', '--chart-1'], ['none', 'None', '--muted-foreground']] as const;
  const priority = PRI.map(([k, n, c]) => ({ name: n, value: m.tasks.filter((t) => (t.priority ?? 'none') === k).length, color: C(c) }));
  const byCat = cats.map((c) => {
    const ts = m.tasks.filter((t) => catOf(t) === c.id);
    return { name: c.name, ...Object.fromEntries(PRI.map(([k]) => [k, ts.filter((t) => (t.priority ?? 'none') === k).length])), n: ts.length };
  }).filter((r) => r.n > 0);
  const timeline = Array.from({ length: 14 }, (_, i) => {
    const key = dayKey(subDays(now, 13 - i));
    return {
      day: format(parseISO(key), 'd MMM'),
      Created: m.tasks.filter((t) => dayKey(new Date(t.createdAt)) === key).length,
      Completed: m.tasks.filter((t) => t.completedAt && dayKey(new Date(t.completedAt)) === key).length,
    };
  });
  const axis = { tick: { fontSize: 10 }, tickLine: false, axisLine: false } as const;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Donut title="Status" data={status} />
        <Donut title="Category" data={category} />
        <Donut title="Priority" data={priority} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.3fr_180px]">
        <div className={panel}>
          <h3 className="mb-2 text-center text-xs font-bold uppercase tracking-wider">Priority by category</h3>
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={byCat} layout="vertical" margin={{ left: 10, right: 8 }}>
                <XAxis type="number" allowDecimals={false} {...axis} />
                <YAxis type="category" dataKey="name" width={80} {...axis} />
                <Tooltip />
                {PRI.map(([k, n, c], i) => <Bar key={k} dataKey={k} name={n} stackId="p" fill={C(c)} radius={i === 3 ? [0, 4, 4, 0] : 0} maxBarSize={16} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={panel}>
          <h3 className="mb-2 text-center text-xs font-bold uppercase tracking-wider">Task activity timeline</h3>
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={timeline} margin={{ left: -24, right: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="day" {...axis} interval={1} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Created" fill={C('--chart-4')} fillOpacity={0.55} radius={[3, 3, 0, 0]} maxBarSize={12} />
                <Bar dataKey="Completed" fill={C('--chart-1')} radius={[3, 3, 0, 0]} maxBarSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={`${panel} flex flex-col items-center justify-center gap-2`}>
          <h3 className="text-xs font-bold uppercase tracking-wider">This week</h3>
          <Ring value={m.weekPct} size={120} stroke={12} label="Completed" />
        </div>
      </div>
    </div>
  );
}
