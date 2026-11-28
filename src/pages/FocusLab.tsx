import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import LabHome, { type Panel } from '../components/lab/LabHome';
import FocusSessions from '../components/lab/FocusSessions';
import MindAttention from '../components/lab/MindAttention';
import EnvChecklist from '../components/lab/EnvChecklist';
import BodyEnergy from '../components/lab/BodyEnergy';
import LabHistory from '../components/lab/LabHistory';
import ActiveSession from '../components/lab/ActiveSession';
import CompletionDialog from '../components/lab/CompletionDialog';
import SessionSetup from '../components/lab/SessionSetup';

const TITLES: Record<Panel, string> = {
  sessions: 'Focus Sessions', mind: 'Mind & Attention', environment: 'Environment Reset', body: 'Body & Energy', history: 'Focus History',
};

export default function FocusLab() {
  const [params, setParams] = useSearchParams();
  const panel = params.get('panel') as Panel | null;
  const [setup, setSetup] = useState(false);
  const open = (p: Panel | null) => setParams(p ? { panel: p } : {});

  return (
    <div className="lab-theme -m-4 min-h-full bg-[hsl(var(--lab-bg))] p-4 sm:-m-6 sm:p-6 lg:-mx-8 lg:-my-8 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          {panel ? (
            <button type="button" onClick={() => open(null)} className="mb-3 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Focus Lab</button>
          ) : null}
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{panel ? TITLES[panel] : 'Focus Lab'}</h1>
          {!panel && <p className="mt-1 text-sm text-muted-foreground">Build attention. Protect your energy. Do meaningful work.</p>}
        </header>
        <AnimatePresence mode="wait">
          <motion.div key={panel ?? 'home'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {!panel && <LabHome onOpen={open} onStart={() => setSetup(true)} />}
            {panel === 'sessions' && <FocusSessions />}
            {panel === 'mind' && <MindAttention />}
            {panel === 'environment' && <EnvChecklist onStart={() => setSetup(true)} />}
            {panel === 'body' && <BodyEnergy />}
            {panel === 'history' && <LabHistory />}
          </motion.div>
        </AnimatePresence>
      </div>
      <SessionSetup open={setup} onOpenChange={setSetup} />
      <ActiveSession />
      <CompletionDialog onAnother={() => setSetup(true)} />
    </div>
  );
}
