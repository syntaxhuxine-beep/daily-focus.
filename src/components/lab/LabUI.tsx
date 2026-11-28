import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';

export function LabCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-2xl border border-foreground/[0.07] bg-card p-5 shadow-[0_1px_3px_hsl(0_0%_0%/0.04)]', className)}>{children}</div>;
}

export function LabTitle({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function Segmented<T extends string | number>({ value, options, onChange, disabled }: { value: T; options: readonly (readonly [NoInfer<T>, string])[]; onChange: (v: NoInfer<T>) => void; disabled?: boolean }) {
  return (
    <div className="inline-flex rounded-full bg-muted p-0.5">
      {options.map(([v, l]) => (
        <button key={String(v)} type="button" disabled={disabled} onClick={() => onChange(v)}
          className={cn('rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-50', value === v ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
          {l}
        </button>
      ))}
    </div>
  );
}
