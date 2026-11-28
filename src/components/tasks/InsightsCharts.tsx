import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Crown } from 'lucide-react';
import DashCard from '../dashboard/DashCard';
import EmptyState from '../dashboard/EmptyState';
import type { RangeStats } from '../../lib/taskInsights';
import { fmtDuration } from '../../lib/taskUtils';

const axis = { tickLine: false, axisLine: false, fontSize: 11, stroke: 'hsl(var(--muted-foreground))' };

function Legend() {
  return (
    <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
      <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-chart-3/40" />Scheduled h</span>
      <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-chart-1" />Tracked h</span>
      <span className="flex items-center gap-1"><span className="h-0.5 w-3 bg-chart-2" />Completion %</span>
    </div>
  );
}

export function ProductivityChart({ stats, onOpenDay }: { stats: RangeStats; onOpenDay: (k: string) => void }) {
  const empty = stats.buckets.every((b) => !b.total);
  return (
    <DashCard title="Productivity" action={!empty && <Legend />}>
      {empty ? (
        <EmptyState icon={BarChart3} title="No tasks in this period" text="Add tasks in the daily planner and they'll chart here." />
      ) : (
        <div className="h-64">
          <ResponsiveContainer>
            <ComposedChart data={stats.buckets} margin={{ top: 6, right: 0, left: -20, bottom: 0 }}
              onClick={(e) => { const k = (e?.activePayload?.[0]?.payload as { key?: string })?.key; if (k) onOpenDay(k); }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={6} />
              <YAxis yAxisId="h" {...axis} allowDecimals />
              <YAxis yAxisId="p" orientation="right" hide domain={[0, 100]} />
              <Tooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 12 }}
                formatter={(v, name) => (name === 'Completion' ? [v === null ? '—' : `${v}%`, name] : [fmtDuration(Number(v) * 60), name])}
              />
              <Bar yAxisId="h" dataKey="planned" name="Scheduled" fill="hsl(var(--chart-3) / 0.35)" radius={[3, 3, 0, 0]} maxBarSize={18} />
              <Bar yAxisId="h" dataKey="actual" name="Tracked" fill="hsl(var(--chart-1))" radius={[3, 3, 0, 0]} maxBarSize={18} />
              <Line yAxisId="p" dataKey="pct" name="Completion" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={{ r: 2 }} connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </DashCard>
  );
}

export function CategoryBreakdown({ stats }: { stats: RangeStats }) {
  const max = Math.max(1, ...stats.categories.map((c) => Math.max(c.actual, c.planned)));
  return (
    <DashCard title="By category">
      {stats.categories.length === 0 ? (
        <EmptyState icon={BarChart3} title="Nothing yet" text="Category totals appear once tasks exist in this period." />
      ) : (
        <div className="space-y-3">
          {stats.topCategory && (
            <p className="flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1.5 text-xs text-accent-foreground">
              <Crown className="h-3.5 w-3.5" />Most productive: <b>{stats.topCategory.name}</b>
            </p>
          )}
          {stats.categories.map((c) => (
            <div key={c.name} className="space-y-1">
              <div className="flex justify-between gap-2 text-xs">
                <span className="truncate font-medium">{c.name}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground">{fmtDuration(c.actual)} / {fmtDuration(c.planned)} · {c.done} done</span>
              </div>
              <div className="relative h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="absolute inset-y-0 left-0 rounded-full bg-muted-foreground/20" style={{ width: `${(c.planned / max) * 100}%` }} />
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(c.actual / max) * 100}%`, backgroundColor: c.color ? `hsl(var(--${c.color}))` : 'hsl(var(--muted-foreground))' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </DashCard>
  );
}
