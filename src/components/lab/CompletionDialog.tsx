import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Coffee, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { cn } from '@project/components/lib/utils';
import { startBreak } from './ActiveSession';
import { useStore } from '../../lib/store';
import { TECH_LABEL, addLabSession, isFocus, setLab, useLab, type LabSession } from '../../lib/labStore';

const fmt = (sec: number) => `${Math.floor(sec / 60)}m ${sec % 60}s`;

export default function CompletionDialog({ onAnother }: { onAnother: () => void }) {
  const lab = useLab();
  const { addFocusSession, logTaskSession } = useStore();
  const p = lab.pending;
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState<number | undefined>();
  useEffect(() => { setNotes(''); setRating(undefined); }, [p?.id]);
  if (!p) return null;

  const save = () => {
    const s: LabSession = { ...p, notes: notes.trim() || undefined, rating };
    addLabSession(s);
    if (isFocus(s) && s.actualSec >= 60) {
      if (s.taskId) {
        logTaskSession(s.taskId, new Date(new Date(s.endedAt).getTime() - s.actualSec * 1000).toISOString(), s.endedAt, s.completed);
      } else {
        addFocusSession({ id: s.id, startedAt: s.startedAt, endedAt: s.endedAt, minutes: Math.round(s.actualSec / 60) });
      }
    }
    const cycle = s.technique === 'pomodoro' && s.completed ? lab.pomo.cycle + 1 : lab.pomo.cycle;
    setLab((d) => ({ ...d, pending: null, pomo: { ...d.pomo, cycle } }));
    return cycle;
  };
  const longNext = (lab.pomo.cycle + 1) % lab.pomo.longEvery === 0;
  const rows: [string, string][] = [
    ['Task / technique', `${p.label} · ${TECH_LABEL[p.technique]}`],
    ['Planned', `${p.plannedMin} min`],
    ['Actual', fmt(p.actualSec)],
    ['Status', p.completed ? 'Completed' : 'Stopped early'],
  ];

  return (
    <Dialog open onOpenChange={() => undefined}>
      <DialogContent className="lab-theme sm:max-w-md [&>button]:hidden">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--lab-sage)/0.15)]">
          <CheckCircle2 className="h-6 w-6 text-[hsl(var(--lab-sage))]" />
        </motion.div>
        <DialogTitle className="text-center">{p.completed ? 'Session complete' : 'Session saved'}</DialogTitle>
        <div className="divide-y rounded-xl border text-sm">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 px-3 py-2"><span className="text-muted-foreground">{k}</span><span className="text-right font-medium">{v}</span></div>)}
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">How focused did you feel? (optional)</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} of 5`} onClick={() => setRating(rating === n ? undefined : n)}>
                <Star className={cn('h-6 w-6 transition-colors', rating && n <= rating ? 'fill-[hsl(var(--lab-lavender))] text-[hsl(var(--lab-lavender))]' : 'text-muted-foreground/40')} />
              </button>
            ))}
          </div>
        </div>
        <Textarea rows={2} value={notes} maxLength={300} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)" />
        {p.technique === 'pomodoro' && p.completed && (
          <Button variant="secondary" onClick={() => { save(); startBreak(longNext ? 'long' : 'short', longNext ? lab.pomo.long : lab.pomo.short); }}>
            <Coffee className="mr-1.5 h-4 w-4" />Take a {longNext ? `${lab.pomo.long}-min long` : `${lab.pomo.short}-min`} break
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => { save(); onAnother(); }}>Start another session</Button>
          <Button onClick={save}>Return to Focus Lab</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
