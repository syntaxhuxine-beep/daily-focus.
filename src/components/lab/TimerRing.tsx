import { useEffect, useState } from 'react';

/** Re-renders every `ms` while enabled; timers derive time from timestamps, not ticks. */
export function useTick(enabled: boolean, ms = 500) {
  const [, set] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const i = setInterval(() => set((x) => x + 1), ms);
    const vis = () => set((x) => x + 1);
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', vis); };
  }, [enabled, ms]);
}

export const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export default function TimerRing({ progress, size = 220, children, color = 'hsl(var(--lab-lavender))' }: { progress: number; size?: number; children?: React.ReactNode; color?: string }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ transition: 'stroke-dashoffset 0.5s linear' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
