import { useEffect } from 'react';
import { Play, Square, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Progress } from '@project/components/ui/progress';
import DashCard from './DashCard';
import { useNow } from '../layout/LiveClock';
import { useStore } from '../../lib/store';

const PRESETS = [25, 50];

export default function FocusQuickStart() {
  const { data, startFocus, stopFocus } = useStore();
  const now = useNow();
  const active = data.activeFocus;
  const total = active ? active.durationMin * 60 : 0;
  const elapsed = active ? Math.floor((now.getTime() - new Date(active.startedAt).getTime()) / 1000) : 0;
  const remaining = Math.max(total - elapsed, 0);

  useEffect(() => {
    if (active && remaining === 0) {
      stopFocus(true);
      toast.success(`Nice work — ${active.durationMin} minute session saved`);
    }
  }, [active, remaining, stopFocus]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <DashCard title="Focus timer">
      {active ? (
        <div className="flex flex-1 flex-col justify-center gap-4">
          <div className="text-center font-mono text-4xl font-semibold tabular-nums">{mm}:{ss}</div>
          <Progress value={(elapsed / total) * 100} className="h-1.5" />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => stopFocus(false)}><X className="mr-1.5 h-4 w-4" />Cancel</Button>
            <Button onClick={() => { stopFocus(true); toast('Session saved'); }}><Square className="mr-1.5 h-3.5 w-3.5" />Stop & save</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center gap-3">
          <p className="text-sm text-muted-foreground">Start a distraction-free session. Time is added to today's total.</p>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((m) => (
              <Button key={m} variant={m === 25 ? 'default' : 'outline'} onClick={() => startFocus(m)}>
                <Play className="mr-1.5 h-3.5 w-3.5" />{m} min
              </Button>
            ))}
          </div>
        </div>
      )}
    </DashCard>
  );
}
