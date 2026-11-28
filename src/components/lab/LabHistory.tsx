import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Bar, CartesianGrid, ComposedChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { History as HistoryIcon, Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { Button } from '@project/components/ui/button';
import { LabCard, LabTitle, Segmented } from './LabUI';
import EmptyState from '../dashboard/EmptyState';
import { labSeries, topTechniques } from '../../lib/labStats';
import { TECH_LABEL, setLab, useLab } from '../../lib/labStore';

const axis = { tick: { fontSize: 10 }, tickLine: false, axisLine: false } as const;

export default function LabHistory() {
  const { sessions } = useLab();
  const [range, setRange] = useState(7);
  const [limit, setLimit] = useState(20);
  const series = useMemo(() => labSeries(sessions, range), [sessions, range]);
  const top = useMemo(() => topTechniques(sessions), [sessions]);
  const sorted = useMemo(() => [...sessions].sort((a, b) => b.endedAt.localeCompare(a.endedAt)), [sessions]);
  if (!sessions.length) return <LabCard><EmptyState icon={HistoryIcon} title="No sessions yet" text="Finish a focus session or exercise and your history will appear here." /></LabCard>;
  const max = Math.max(1, ...top.map((t) => t.count));

  return (
    <div className="space-y-5">
      <div className="flex justify-end"><Segmented value={range} onChange={setRange} options={[[7, 'Week'], [30, 'Month']]} /></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <LabCard>
          <LabTitle title="Focus by day" desc="Actual focused minutes (bars) vs planned (line) and completed sessions." />
          <div className="h-52"><ResponsiveContainer>
            <ComposedChart data={series} margin={{ left: -20, right: 4 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" {...axis} /><YAxis allowDecimals={false} {...axis} />
              <Tooltip />
              <Bar dataKey="minutes" name="Actual min" fill="hsl(var(--lab-lavender))" radius={[4, 4, 0, 0]} maxBarSize={20} />
              <Line dataKey="planned" name="Planned min" stroke="hsl(var(--lab-blue))" strokeDasharray="4 3" dot={false} />
              <Line dataKey="completed" name="Completed" stroke="hsl(var(--lab-sage))" dot={{ r: 2 }} />
            </ComposedChart>
          </ResponsiveContainer></div>
        </LabCard>
        <LabCard>
          <LabTitle title="Your focus ratings" desc="Average self-rating per day (1–5)." />
          <div className="h-52">{series.some((s) => s.rating) ? <ResponsiveContainer>
            <LineChart data={series} margin={{ left: -20, right: 4 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" {...axis} /><YAxis domain={[1, 5]} allowDecimals={false} {...axis} />
              <Tooltip /><Line dataKey="rating" name="Rating" stroke="hsl(var(--lab-lavender))" strokeWidth={2} connectNulls dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer> : <p className="pt-20 text-center text-xs text-muted-foreground">Rate a session to see this.</p>}</div>
        </LabCard>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
        <LabCard>
          <LabTitle title="Most-used techniques" />
          <div className="space-y-2.5">{top.map((t) => (
            <div key={t.name}>
              <div className="mb-1 flex justify-between text-xs"><span>{t.name}</span><span className="tabular-nums text-muted-foreground">{t.count}</span></div>
              <div className="h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-[hsl(var(--lab-lavender))] transition-all" style={{ width: `${(t.count / max) * 100}%` }} /></div>
            </div>
          ))}</div>
        </LabCard>
        <LabCard className="overflow-x-auto">
          <LabTitle title="Session history" />
          <Table>
            <TableHeader><TableRow><TableHead>When</TableHead><TableHead>Session</TableHead><TableHead className="text-right">Planned</TableHead><TableHead className="text-right">Actual</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>{sorted.slice(0, limit).map((s) => (
              <TableRow key={s.id}>
                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{format(new Date(s.endedAt), 'd MMM, HH:mm')}</TableCell>
                <TableCell className="max-w-[200px] text-xs"><p className="truncate font-medium">{s.label}</p><p className="text-muted-foreground">{TECH_LABEL[s.technique]}{s.rating ? ` · ★${s.rating}` : ''}</p></TableCell>
                <TableCell className="text-right text-xs tabular-nums">{s.plannedMin}m</TableCell>
                <TableCell className="text-right text-xs tabular-nums">{Math.floor(s.actualSec / 60)}m {s.actualSec % 60}s</TableCell>
                <TableCell className="text-xs">{s.completed ? 'Completed' : 'Stopped'}</TableCell>
                <TableCell><button type="button" aria-label="Delete record" className="text-muted-foreground hover:text-foreground" onClick={() => setLab((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== s.id) }))}><Trash2 className="h-3.5 w-3.5" /></button></TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
          {sorted.length > limit && <Button variant="ghost" size="sm" className="mt-2" onClick={() => setLimit((l) => l + 20)}>Show more</Button>}
          <p className="mt-2 text-[11px] text-muted-foreground">Deleting here removes the Focus Lab record only; time already saved to a task or the Dashboard stays.</p>
        </LabCard>
      </div>
    </div>
  );
}
