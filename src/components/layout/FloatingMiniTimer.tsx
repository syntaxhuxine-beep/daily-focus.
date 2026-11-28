import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Pause, Play, RotateCcw, Grip, X, PictureInPicture2 } from 'lucide-react';
import { useTimerState, updateTimer, resetTimer } from '../../lib/timerStore';

const pad = (n: number) => String(n).padStart(2, '0');
function timeText(seconds: number) {
  const n = Math.max(0, Math.floor(seconds));
  return `${pad(Math.floor(n / 3600))}:${pad(Math.floor((n % 3600) / 60))}:${pad(n % 60)}`;
}
type Pos = { x: number; y: number };
type Size = { width: number; height: number };
const POS_KEY = 'daily-focus:mini-timer-position';
const SIZE_KEY = 'daily-focus:mini-timer-size';
const VISIBLE_KEY = 'daily-focus:mini-timer-visible';

function MiniTimerContent({ onClose, compact = false }: { onClose?: () => void; compact?: boolean }) {
  const timer = useTimerState();
  const [clockNow, setClockNow] = useState(new Date());
  useEffect(() => {
    const id = window.setInterval(() => setClockNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const display = timer.mode === 'stopwatch' ? timeText(timer.elapsed) : timer.mode === 'clock' ? clockNow.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : timeText(timer.remaining);
  const modeLabel = timer.mode === 'pomodoro' ? (timer.pomodoroBreak ? 'Break' : 'Pomodoro') : timer.mode === 'stopwatch' ? 'Stopwatch' : timer.mode === 'clock' ? 'Clock' : 'Timer';
  if (compact) return (
    <div className="mini-pip-content" style={{ fontFamily: '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'clamp(7px, 4cqh, 22px)', padding: 'clamp(10px, 5cqh, 30px) clamp(10px, 5cqw, 20px)', color: 'var(--mini-fg)', width: '100%', height: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
      <div style={{ fontSize: 'clamp(8px, 2.5cqh, 10px)', letterSpacing: '0.28em', textTransform: 'uppercase', opacity: .52 }}>{modeLabel}</div>
      <div style={{ fontFamily: '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif', fontSize: 'clamp(28px, 16cqw, 88px)', lineHeight: 1.05, fontWeight: 350, letterSpacing: '-0.055em', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum" 1' }}>{display}</div>
      <div style={{ width: '78%', height: 1, background: 'var(--mini-border)', position: 'relative' }}><div style={{ position: 'absolute', left: 0, top: -0.5, width: timer.running ? '36%' : '8%', height: 2, background: 'var(--mini-accent)', transition: 'width .35s ease' }} /></div>
      <div style={{ fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', opacity: .38 }}>{timer.mode === 'clock' ? 'Local time' : timer.running ? 'In progress' : 'Paused'}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 2 }}>
        {timer.mode !== 'clock' && <button title={timer.running ? 'Pause' : 'Start'} onClick={() => updateTimer({ running: !timer.running })} style={pipButton(true)}>{timer.running ? 'Ⅱ' : '▶'}</button>}
        <button title="Reset" onClick={resetTimer} style={pipButton(false)}>↺</button>
        {onClose && <button title="Close mini timer" onClick={onClose} style={pipButton(false)}>×</button>}
      </div>
    </div>
  );
  return null;
}
function pipButton(primary: boolean): CSSProperties {
  return { border: '1px solid var(--mini-border)', borderRadius: 999, width: 32, height: 32, flex: '0 0 auto', cursor: 'pointer', background: primary ? 'var(--mini-accent)' : 'transparent', color: primary ? 'var(--mini-accent-fg)' : 'var(--mini-fg)', fontSize: 15 };
}

export default function FloatingMiniTimer() {
  const [visible, setVisible] = useState(() => { try { return localStorage.getItem(VISIBLE_KEY) === 'true'; } catch { return false; } });
  const [pos, setPos] = useState<Pos>(() => {
    try { return JSON.parse(localStorage.getItem(POS_KEY) || 'null') || { x: Math.max(16, window.innerWidth - 370), y: Math.max(16, window.innerHeight - 470) }; }
    catch { return { x: 24, y: 24 }; }
  });
  const [size, setSize] = useState<Size>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SIZE_KEY) || 'null');
      // Migrate the old tiny default instead of letting it persist after the redesign.
      if (!saved || saved.width < 240 || saved.height < 300) return { width: 350, height: 450 };
      return { width: Math.min(720, saved.width), height: Math.min(800, saved.height) };
    } catch { return { width: 350, height: 450 }; }
  });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const pipRoot = useRef<Root | null>(null);
  const pipWindow = useRef<Window | null>(null);
  const miniRef = useRef<HTMLDivElement | null>(null);

  const saveVisible = (next: boolean) => {
    setVisible(next);
    try { localStorage.setItem(VISIBLE_KEY, String(next)); } catch { /* optional */ }
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
      setPos({ x: Math.min(window.innerWidth - 100, Math.max(4, drag.current.left + dx)), y: Math.min(window.innerHeight - 48, Math.max(4, drag.current.top + dy)) });
    };
    const onUp = () => {
      if (drag.current) {
        drag.current = null;
        try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch { /* optional */ }
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  }, [pos]);

  useEffect(() => {
    const show = () => saveVisible(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === VISIBLE_KEY && e.newValue !== null) setVisible(e.newValue === 'true');
      if (e.key === SIZE_KEY && e.newValue) { try { setSize(JSON.parse(e.newValue)); } catch { /* ignore */ } }
      if (e.key === POS_KEY && e.newValue) { try { setPos(JSON.parse(e.newValue)); } catch { /* ignore */ } }
    };
    window.addEventListener('daily-focus:show-mini', show);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener('daily-focus:show-mini', show); window.removeEventListener('storage', onStorage); };
  }, []);

  useEffect(() => {
    const onResize = () => setPos(p => ({ x: Math.min(window.innerWidth - 100, p.x), y: Math.min(window.innerHeight - 48, p.y) }));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => () => { pipRoot.current?.unmount(); }, []);

  useEffect(() => {
    const node = miniRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const next = { width: Math.min(720, Math.max(240, Math.round(rect.width))), height: Math.min(800, Math.max(96, Math.round(rect.height))) };
      setSize(current => {
        if (current.width === next.width && current.height === next.height) return current;
        try { localStorage.setItem(SIZE_KEY, JSON.stringify(next)); } catch { /* optional */ }
        return next;
      });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible && pipWindow.current && !pipWindow.current.closed) pipWindow.current.close();
  }, [visible]);

  const openPictureInPicture = async () => {
    type PiPWindow = Window & { documentPictureInPicture?: { requestWindow: (options?: { width?: number; height?: number }) => Promise<Window> } };
    const api = (window as PiPWindow).documentPictureInPicture;
    if (!api) {
      window.alert('Your browser does not support floating mini windows. Try the latest Google Chrome or Microsoft Edge.');
      return;
    }
    try {
      if (pipWindow.current && !pipWindow.current.closed) { pipWindow.current.focus(); return; }
      const win = await api.requestWindow({ width: size.width, height: size.height });
      pipWindow.current = win;
      const doc = win.document;
      doc.title = 'Daily Focus · Mini Timer';
      doc.documentElement.style.cssText = 'height:100%;margin:0;';
      doc.body.style.cssText = 'height:100%;margin:0;overflow:hidden;background:Canvas;color:CanvasText;';
      const style = doc.createElement('style');
      style.textContent = `
        :root { color-scheme: light dark; --mini-fg: CanvasText; --mini-border: color-mix(in srgb, CanvasText 18%, transparent); --mini-accent: #7660c8; --mini-accent-fg: white; }
        * { box-sizing:border-box; } body { background:Canvas; color:CanvasText; }
        #mini-root { width:100%; height:100%; min-width:220px; min-height:64px; overflow:hidden; container-type:size; }
        @container (max-height: 150px) { .mini-pip-content { flex-direction:row !important; justify-content:space-between !important; gap:8px !important; padding:8px 10px !important; } .mini-pip-content > div:nth-child(3), .mini-pip-content > div:nth-child(4) { display:none; } .mini-pip-content > div:nth-child(2) { font-size:clamp(18px, 10cqw, 36px) !important; } }
        @container (max-width: 260px) { .mini-pip-content { gap:5px !important; padding:6px !important; } .mini-pip-content > div:first-child { display:none; } }
        button { font-family:inherit; } 
      `;
      doc.head.appendChild(style);
      const mount = doc.createElement('div');
      mount.id = 'mini-root';
      doc.body.appendChild(mount);
      const root = createRoot(mount);
      pipRoot.current = root;
      root.render(<MiniTimerContent compact onClose={() => { try { localStorage.setItem(VISIBLE_KEY, 'false'); } catch { /* optional */ } saveVisible(false); win.close(); }} />);
      win.addEventListener('pagehide', () => {
        root.unmount();
        pipRoot.current = null;
        pipWindow.current = null;
        try { localStorage.setItem(VISIBLE_KEY, 'false'); } catch { /* optional */ }
        setVisible(false);
      }, { once: true });
    } catch (error) {
      console.error('Unable to open floating timer window', error);
    }
  };

  if (!visible) return null;
  return (
    <div ref={miniRef} className="fixed z-[100] flex select-none items-center gap-2 rounded-2xl border border-border bg-card text-card-foreground shadow-xl backdrop-blur-xl" style={{ left: pos.x, top: pos.y, width: size.width, height: size.height, minWidth: 240, minHeight: 96, flexDirection: size.height > 200 ? 'column' : 'row', justifyContent: 'center', gap: size.height > 200 ? 18 : 8, resize: 'both', overflow: 'auto', maxWidth: 'calc(100vw - 8px)', maxHeight: 'calc(100vh - 8px)', touchAction: 'auto', boxSizing: 'border-box', padding: size.height < 140 ? '8px' : '18px' }}>
      <button aria-label="Drag mini timer" title="Drag to move" onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, left: pos.x, top: pos.y }; }} className="cursor-grab rounded-lg p-1.5 text-muted-foreground hover:bg-muted active:cursor-grabbing"><Grip size={15} /></button>
      <div className="min-w-0 flex-1">
        <div className="font-mono font-semibold tabular-nums tracking-tight" style={{ fontSize: `clamp(20px, ${Math.round(size.width * 0.12)}px, 88px)`, lineHeight: 1.08, fontWeight: 500, letterSpacing: '-0.045em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip', fontVariantNumeric: 'tabular-nums' }}><MiniTimerValue /></div>
        <div className="text-[10px] text-muted-foreground"><MiniTimerLabel /></div>
      </div>
      <button aria-label="Start or pause timer" onClick={() => { const event = new Event('daily-focus:toggle-timer'); window.dispatchEvent(event); }} className="rounded-full bg-primary p-2 text-primary-foreground transition hover:opacity-85"><MiniTimerPlay /></button>
      <button aria-label="Reset timer" onClick={() => window.dispatchEvent(new Event('daily-focus:reset-timer'))} className="rounded-full p-2 text-muted-foreground hover:bg-muted"><RotateCcw size={14} /></button>
      <button aria-label="Open always-on-top window" title="Keep visible over other tabs" onClick={openPictureInPicture} className="rounded-full p-2 text-muted-foreground hover:bg-muted"><PictureInPicture2 size={14} /></button>
      <button aria-label="Close mini timer" title="Close mini timer" onClick={() => saveVisible(false)} className="rounded-full p-1.5 text-muted-foreground hover:bg-muted"><X size={14} /></button>
    </div>
  );
}

function MiniTimerValue() {
  const timer = useTimerState();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(id); }, []);
  return timer.mode === 'clock' ? now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : timeText(timer.mode === 'stopwatch' ? timer.elapsed : timer.remaining);
}
function MiniTimerLabel() {
  const timer = useTimerState();
  return timer.mode === 'pomodoro' ? (timer.pomodoroBreak ? 'Break' : 'Pomodoro') : timer.mode === 'stopwatch' ? 'Stopwatch' : timer.mode === 'clock' ? 'Clock' : 'Timer';
}
function MiniTimerPlay() {
  const timer = useTimerState();
  useEffect(() => {
    const toggle = () => updateTimer({ running: !timer.running });
    const reset = () => resetTimer();
    window.addEventListener('daily-focus:toggle-timer', toggle);
    window.addEventListener('daily-focus:reset-timer', reset);
    return () => { window.removeEventListener('daily-focus:toggle-timer', toggle); window.removeEventListener('daily-focus:reset-timer', reset); };
  }, [timer.running]);
  return timer.running ? <Pause size={14} /> : <Play size={14} />;
}
