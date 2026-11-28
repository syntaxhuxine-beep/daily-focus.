import type { ReactNode } from 'react';
import { Card } from '@project/components/ui/card';
import { cn } from '@project/components/lib/utils';

type Props = { title: string; action?: ReactNode; className?: string; children: ReactNode };

export default function DashCard({ title, action, className, children }: Props) {
  return (
    <Card className={cn('flex h-full flex-col p-5 shadow-sm', className)}>
      <div className="mb-4 flex min-h-8 items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </Card>
  );
}
