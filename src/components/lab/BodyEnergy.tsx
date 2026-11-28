import { useState } from 'react';
import { format, parseISO, subDays } from 'date-fns';
import { Footprints, Minus, Moon, Plus, Salad, StretchHorizontal, Droplets, type LucideIcon } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { Switch } from '@project/components/ui/switch';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { LabCard, LabTitle, Segmented } from './LabUI';
import { recordExercise } from './MindAttention';
import { localDay, setLab, useLab, type Targets, type WellnessEntry } from '../../lib/labStore';

type Key = keyof Targets;
const METRICS: { key: Key; label: string; unit: string; icon: LucideIcon; step: number }[] = [
  { key: 'sleep', label: 'Sleep', unit: 'h', icon: Moon, step: 0.5 },
  { key: 'water', label: 'Water', unit: 'glasses', icon: Droplets, step: 1 },
  { key: 'movement', label: 'Movement', unit: 'min', icon: Footprints, step: 5 },
  { key: 'stretch', label: 'Stretch breaks', unit: '', icon: StretchHorizontal, step: 1 },
  { key: 'meals', label: 'Balanced meals', unit: '', icon: Salad, step: 1 },
];
const EMPTY: WellnessEntry = { water: 0, movement: 0, stretch: 0, meals: 0 };

export default function BodyEnergy() {
  const { wellness, targets, moveReminder } = useLab();
  const [editT, setEditT] = useState(false);
  const [trend, setTrend] = useState<Key>('water');
  const today = localDay();
  const e = { ...EMPTY, ...wellness[today] };
  const setE = (k: Key, v: number) => setLab((d) => ({ ...d, wellness: { ...d.wellness, [today]: { ...EMPTY, ...d.wellness[today], [k]: Math.max(0, Math.round(v * 2) / 2) } } }));
  const logMove = (kind: 'walk' | 'stretch', min: number) => {
    if (kind === 'walk') setE('movement', e.movement + min); else setE('stretch', e.stretch + 1);
    recordExercise('movement', kind === 'walk' ? `${min}-min walk` : 'Stretch break', min, min * 60);
    toast.success(kind === 'walk' ? `Logged a ${min}-min walk` : 'Stretch break logged');
  };
  const week = Array.from({ length: 7 }, (_, i) => {
    const k = localDay(subDays(new Date(), 6 - i));
    const v = wellness[k]?.[trend];
    return { day: format(parseISO(k), 'EEE'), value: v ?? 0, has: v !== undefined };
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <LabCard>
        <LabTitle title="Today’s check-in" desc="Your own targets — adjust them to what works for you."
          action={<Button size="sm" variant="ghost" className="rounded-full" onClick={() => setEditT((x) => !x)}>{editT ? 'Done' : 'Targets'}</Button>} />
        <div className="space-y-4">
          {METRICS.map(({ key, label, unit, icon: Icon, step }) => {
            const v = e[key] ?? 0;
            const pct = Math.min(100, (v / targets[key]) * 100);
            return (
              <div key={key}>
                <div className="mb-1.5 flex items-center gap-2 text-sm">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{label}</span>
                  {editT ? (
                    <label className="flex items-center gap-1 text-xs text-muted-foreground">Target
                      <Input type="number" min={step} step={step} value={targets[key]} className="h-7 w-16 text-xs"
                        onChange={(ev) => { const n = Number(ev.target.value); if (n > 0) setLab((d) => ({ ...d, targets: { ...d.targets, [key]: n } })); }} />
                    </label>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button type="button" aria-label={`Less ${label}`} onClick={() => setE(key, v - step)} className="rounded-full p-1 hover:bg-muted"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-20 text-center text-xs tabular-nums">{v} / {targets[key]} {unit}</span>
                      <button type="button" aria-label={`More ${label}`} onClick={() => setE(key, v + step)} className="rounded-full p-1 hover:bg-muted"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                  )}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-[hsl(var(--lab-sage))] transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground">A personal log, not medical advice.</p>
      </LabCard>
      <div className="space-y-5">
        <LabCard>
          <LabTitle title="Move a little" desc="Log a short walk or stretch." />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => logMove('walk', 10)}><Footprints className="mr-1.5 h-3.5 w-3.5" />10-min walk</Button>
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => logMove('walk', 20)}>20-min walk</Button>
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => logMove('stretch', 3)}><StretchHorizontal className="mr-1.5 h-3.5 w-3.5" />Stretch</Button>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4 text-sm">
            <div><p>Movement reminder</p><p className="text-xs text-muted-foreground">During focus sessions</p></div>
            <div className="flex items-center gap-2">
              <Input type="number" min={10} max={180} value={moveReminder.minutes} disabled={!moveReminder.enabled} className="h-8 w-16 text-xs" aria-label="Reminder interval"
                onChange={(ev) => { const n = Number(ev.target.value); if (n >= 10 && n <= 180) setLab((d) => ({ ...d, moveReminder: { ...d.moveReminder, minutes: n } })); }} />
              <span className="text-xs text-muted-foreground">min</span>
              <Switch checked={moveReminder.enabled} onCheckedChange={(enabled) => setLab((d) => ({ ...d, moveReminder: { ...d.moveReminder, enabled } }))} />
            </div>
          </div>
        </LabCard>
        <LabCard>
          <LabTitle title="This week" />
          <Segmented value={trend} onChange={setTrend} options={METRICS.map((m) => [m.key, m.label.split(' ')[0]] as [Key, string])} />
          <div className="mt-3 h-36">
            {week.some((w) => w.has) ? (
              <ResponsiveContainer>
                <BarChart data={week} margin={{ left: -28, right: 4, top: 4 }}>
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
                  <Bar dataKey="value" name={METRICS.find((m) => m.key === trend)!.label} fill="hsl(var(--lab-sage))" radius={[4, 4, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="pt-12 text-center text-xs text-muted-foreground">No entries this week yet.</p>}
          </div>
        </LabCard>
      </div>
    </div>
  );
}
