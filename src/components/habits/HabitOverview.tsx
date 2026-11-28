import { endOfMonth, format, startOfMonth } from 'date-fns';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Ring from '../Ring';
import type { MonthStats } from '../../lib/habitStats';

const panel = 'rounded-xl border bg-card p-4 shadow-sm';
const COLORS = ['--chart-3', '--chart-1', '--chart-4', '--chart-2', '--chart-5'];

function InfoPanel({ stats, month }: { stats: MonthStats; month: Date }) {
  const rows: [string, string | number][] = [
    ['Start date', format(startOfMonth(month), 'MMM d, yyyy')],
    ['End date', format(endOfMonth(month), 'MMM d, yyyy')],
    ['Days left', stats.daysLeft],
    ['Daily habits', stats.perHabit.length],
    ['Monthly goal', stats.totalGoal],
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className={`${panel} bg-chart-3/10 text-center`}>
        <h2 className="text-3xl font-bold tracking-tight">{format(month, 'MMMM')}</h2>
        <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">— Habit tracker —</p>
      </div>
      <div className={`${panel} p-0`}>
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between border-b px-4 py-1.5 text-xs last:border-0">
            <span className="text-muted-foreground">{k}</span><span className="font-semibold tabular-nums">{v}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        <div className="overflow-hidden rounded-xl border text-center shadow-sm">
          <div className="bg-chart-1/20 py-1 text-xs font-bold uppercase tracking-wider">Completed</div>
          <div className="py-2 text-3xl font-bold tabular-nums text-chart-1">{stats.goalDone}</div>
        </div>
        <div className="overflow-hidden rounded-xl border text-center shadow-sm">
          <div className="bg-chart-4/20 py-1 text-xs font-bold uppercase tracking-wider">Remaining</div>
          <div className="py-2 text-3xl font-bold tabular-nums text-chart-4">{stats.remaining}</div>
        </div>
      </div>
    </div>
  );
}

function BarList({ title, items, suffix }: { title: string; items: { name: string; value: number }[]; suffix?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className={panel}>
      <h3 className="mb-3 text-center text-xs font-bold uppercase tracking-wider">{title}</h3>
      {items.length === 0 ? <p className="text-center text-xs text-muted-foreground">Nothing yet</p> : (
        <div className="space-y-1.5">
          {items.map((it, i) => (
            <div key={it.name} className="flex items-center gap-2 text-xs">
              <span className="w-24 shrink-0 truncate" title={it.name}>{it.name}</span>
              <div className="relative h-4 flex-1 rounded bg-muted">
                <div className="absolute inset-y-0 left-0 rounded" style={{ width: `${(it.value / max) * 100}%`, background: `hsl(var(${COLORS[i % 5]}) / 0.7)` }} />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold tabular-nums">{it.value}{suffix}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HabitOverview({ stats, month }: { stats: MonthStats; month: Date }) {
  const top = [...stats.perHabit].sort((a, b) => b.done - a.done).slice(0, 6).map((p) => ({ name: p.habit.name, value: p.done }));
  const active = stats.perHabit.filter((p) => p.current > 0).sort((a, b) => b.current - a.current).slice(0, 8).map((p) => ({ name: p.habit.name, value: p.current }));
  const chart = stats.daily.map((d) => ({ day: d.label, pct: d.pct }));
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr_240px]">
      <InfoPanel stats={stats} month={month} />
      <div className="flex min-w-0 flex-col gap-4">
        <div className={`${panel} grid grid-cols-2 gap-4 sm:grid-cols-4`}>
          <Ring value={stats.momentum} label="Momentum" color="hsl(var(--chart-3))" />
          <Ring value={stats.dailyPct} label="Daily progress" />
          <Ring value={stats.weeklyPct} label="Weekly progress" />
          <Ring value={stats.monthlyPct} label="Monthly progress" />
        </div>
        <div className={`${panel} flex-1`}>
          <h3 className="mb-2 text-center text-xs font-bold uppercase tracking-wider">Daily progress</h3>
          <div className="h-56">
            <ResponsiveContainer>
              <AreaChart data={chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="hab-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} interval={1} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip formatter={(v) => [`${v}%`, 'Completed']} labelFormatter={(l) => `${format(month, 'MMM')} ${l}`} />
                <Area type="monotone" dataKey="pct" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#hab-area)" connectNulls={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <BarList title="Top habits" items={top} />
        <BarList title="Active streaks" items={active} suffix="d" />
      </div>
    </div>
  );
}
