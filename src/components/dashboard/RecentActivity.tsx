import { formatDistanceToNow } from 'date-fns';
import { CheckCircle2, Flame, History, Timer } from 'lucide-react';
import DashCard from './DashCard';
import EmptyState from './EmptyState';
import { useStore } from '../../lib/store';
import { recentActivity } from '../../lib/stats';

const ICONS = { task: CheckCircle2, habit: Flame, focus: Timer };

export default function RecentActivity() {
  const { data } = useStore();
  const items = recentActivity(data);

  return (
    <DashCard title="Recent activity">
      {items.length === 0 ? (
        <EmptyState icon={History} title="Nothing yet" text="Completed tasks, habit check-ins and focus sessions will appear here." />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const Icon = ICONS[item.kind];
            return (
              <li key={item.id} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm">{item.text}</p>
                  <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(item.at), { addSuffix: true })}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashCard>
  );
}
