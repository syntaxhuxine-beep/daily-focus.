import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Ear, Flame, Hand, Lightbulb, Play, Square } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';

const STEPS = [
  { icon: Ear, title: 'Create Outcomes', color: '48 85% 48%', desc: 'Define goals positively and with your senses.',
    how: ['Say what you want, not what you avoid.', 'Imagine what you’ll see, hear and feel on success day.', 'Make it specific, in your control, with a date.'] },
  { icon: Hand, title: 'Anchor States', color: '25 80% 52%', desc: 'Trigger confidence with a physical or verbal cue.',
    how: ['Relive a moment you felt unstoppable.', 'At the peak, press thumb + finger and say “Let’s go”.', 'Repeat 5×, then use the cue before every session.'] },
  { icon: Lightbulb, title: 'Reframe Challenges', color: '4 72% 58%', desc: 'See setbacks as growth opportunities.',
    how: ['Ask “What is this teaching me?”', '“I failed” → “I found what to revise.”', 'Write if-then plans for obstacles.'] },
  { icon: Flame, title: 'Visualize Emotion', color: '320 60% 58%', desc: 'Feel success vividly to strengthen motivation.',
    how: ['Close your eyes for 90 seconds daily.', 'See success through your own eyes, bright and close.', 'Let the pride grow in your body.'] },
];

function Practice() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const msg = left > 60 ? 'Breathe slowly… picture where you succeed.' : left > 30 ? 'See it vividly. Hear the congratulations.' : 'Feel the pride. Fire your anchor.';
  return (
    <div className="mt-3 flex items-center gap-3">
      <Button size="sm" variant={left ? 'outline' : 'secondary'} className="h-8" onClick={() => setLeft(left ? 0 : 90)}>
        {left ? <><Square className="mr-1 h-3 w-3" />Stop</> : <><Play className="mr-1 h-3 w-3" />90s practice</>}
      </Button>
      {left > 0 && (
        <div className="flex flex-1 items-center gap-2 text-xs text-muted-foreground">
          <motion.span className="h-3 w-3 rounded-full bg-primary" animate={{ scale: [1, 1.6, 1] }} transition={{ duration: 4, repeat: Infinity }} />
          {msg} <span className="tabular-nums">{left}s</span>
        </div>
      )}
    </div>
  );
}

export default function NlpGuide() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const s = STEPS[active];
  return (
    <section className="rounded-xl border bg-card">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-end gap-0.5">
            {STEPS.map((st, i) => <span key={i} className="w-1.5 rounded-sm" style={{ height: 6 + i * 4, background: `hsl(${st.color})` }} />)}
          </div>
          <span className="text-sm font-semibold">Achieving goals with NLP</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">· 4 steps</span>
        </div>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="border-t px-4 pb-4 pt-5">
              <div className="flex items-end gap-2">
                {STEPS.map((st, i) => (
                  <motion.button key={st.title} type="button" onClick={() => setActive(i)}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                    className="group flex flex-1 flex-col items-center gap-1.5">
                    <st.icon className={cn('h-4 w-4 transition-colors', active === i ? '' : 'text-muted-foreground')} style={active === i ? { color: `hsl(${st.color})` } : undefined} />
                    <motion.span layout className="w-full rounded-md" animate={{ opacity: active === i ? 1 : 0.35 }}
                      style={{ height: 14 + i * 12, background: `hsl(${st.color})` }} />
                    <span className={cn('text-center text-[11px] leading-tight', active === i ? 'font-semibold' : 'text-muted-foreground')}>{st.title}</span>
                  </motion.button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.2 }}
                  className="mt-4 border-l-2 pl-3" style={{ borderColor: `hsl(${s.color})` }}>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {s.how.map((h, i) => <li key={h} className="flex gap-2"><span className="font-semibold tabular-nums" style={{ color: `hsl(${s.color})` }}>{i + 1}</span>{h}</li>)}
                  </ul>
                  {(active === 1 || active === 3) && <Practice />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
