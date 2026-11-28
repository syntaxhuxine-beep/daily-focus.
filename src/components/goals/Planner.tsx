import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';

/** Pastel label bar like a printed planner header. */
export function Band({ children, tone, className }: { children: ReactNode; tone: 'mint' | 'pink' | 'sand' | 'navy'; className?: string }) {
  const tones = {
    mint: 'bg-[hsl(150_40%_90%)] text-foreground',
    pink: 'bg-[hsl(350_80%_92%)] text-foreground',
    sand: 'bg-[hsl(32_35%_86%)] text-foreground',
    navy: 'bg-[hsl(220_30%_40%)] text-white',
  };
  return <div className={cn('py-1 text-center text-[10px] font-bold uppercase tracking-[0.2em]', tones[tone], className)}>{children}</div>;
}

/** A list of editable ruled lines. Empty trailing line always available. */
export function Lines({ values, onChange, placeholder, min = 3, max = 6 }: { values: string[]; onChange: (v: string[]) => void; placeholder: string; min?: number; max?: number }) {
  const shown = [...values];
  while (shown.length < min || (shown[shown.length - 1]?.trim() && shown.length < max)) shown.push('');
  return (
    <div>
      {shown.map((v, i) => (
        <input key={i} value={v} maxLength={120} placeholder={i === 0 ? placeholder : ''}
          onChange={(e) => { const n = [...shown]; n[i] = e.target.value; onChange(n.filter((x, j) => x.trim() || j < min)); }}
          className="block h-8 w-full border-b border-foreground/20 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-primary" />
      ))}
    </div>
  );
}
