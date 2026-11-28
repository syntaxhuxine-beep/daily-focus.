import { Settings2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Button } from '@project/components/ui/button';
import { useStore, type DailyTarget } from '../../lib/store';
import { targetLabel } from '../../lib/taskUtils';

export default function TargetSettings() {
  const { data, setDailyTarget } = useStore();
  const t = data.dailyTarget;
  const isMin = t.metric === 'minutes';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs text-muted-foreground">
          <Settings2 className="h-3.5 w-3.5" />Target: {targetLabel(t)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 space-y-3">
        <div>
          <p className="text-sm font-semibold">Daily target</p>
          <p className="text-xs text-muted-foreground">A day counts towards your streak only when this is reached.</p>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Measure</Label>
          <Select value={t.metric} onValueChange={(m) => setDailyTarget({ metric: m as DailyTarget['metric'], value: m === 'minutes' ? 180 : m === 'tasks' ? 5 : 3 })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="tasks">Tasks completed</SelectItem>
              <SelectItem value="minutes">Focused work time</SelectItem>
              <SelectItem value="habits">Habits checked off</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">{isMin ? 'Hours of work' : 'At least'}</Label>
          <Input
            type="number" min={isMin ? 0.25 : 1} step={isMin ? 0.25 : 1} max={isMin ? 16 : 50} className="h-9"
            value={isMin ? t.value / 60 : t.value}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!(n > 0)) return;
              setDailyTarget({ ...t, value: isMin ? Math.round(n * 60) : Math.round(n) });
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
