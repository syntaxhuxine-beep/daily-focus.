import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';
import DashCard from './DashCard';
import EmptyState from './EmptyState';
import { useStore } from '../../lib/store';
import { weeklySeries } from '../../lib/stats';

function Legend() {
  return (
    <div className="flex items-center gap-4 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-1" />Focus min</span>
      <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-chart-2" />Tasks done</span>
    </div>
  );
}

export default function WeeklyChart({ now }: { now: Date }) {
  const { data } = useStore();
  const series = weeklySeries(data, now);
  const empty = series.every((d) => d.focus === 0 && d.tasks === 0);

  return (
    <DashCard title="Last 7 days" action={!empty && <Legend />}>
      {empty ? (
        <EmptyState icon={BarChart3} title="No activity this week" text="Finish tasks or focus sessions and your week will chart here." />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer>
            <BarChart data={series} barGap={4} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" />
              <YAxis yAxisId="f" tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
              <YAxis yAxisId="t" hide allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 12 }}
              />
              <Bar yAxisId="f" dataKey="focus" name="Focus (min)" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar yAxisId="t" dataKey="tasks" name="Tasks done" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </DashCard>
  );
}
