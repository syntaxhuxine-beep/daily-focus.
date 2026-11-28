import type { LucideIcon } from 'lucide-react';
import { Card } from '@project/components/ui/card';
import { Progress } from '@project/components/ui/progress';

type Props = { label: string; value: string; hint: string; percent: number; icon: LucideIcon };

export default function StatCard({ label, value, hint, percent, icon: Icon }: Props) {
  return (
    <Card className="flex h-full flex-col gap-4 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold tabular-nums">{value}</div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>
      </div>
      <Progress value={percent} className="mt-auto h-1.5" />
    </Card>
  );
}
