import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';

export default function Section({ title, children, className, bodyClass, action }: { title: string; children: ReactNode; className?: string; bodyClass?: string; action?: ReactNode }) {
  return (
    <section className={cn('flex flex-col', className)}>
      <div className="flex items-center justify-between">
        <h2 className="planner-tape inline-block py-1.5 pl-5 pr-8 text-xs font-bold uppercase tracking-[0.15em] text-foreground/80">{title}</h2>
        {action}
      </div>
      <div className={cn('mt-2 flex-1 rounded-md p-3', bodyClass ?? 'planner-grid')}>{children}</div>
    </section>
  );
}
