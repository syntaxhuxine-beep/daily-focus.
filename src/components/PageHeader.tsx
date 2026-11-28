import type { ReactNode } from 'react';

export default function PageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-1">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {description && <p className="text-sm text-muted-foreground sm:text-base">{description}</p>}
      {children}
    </div>
  );
}
