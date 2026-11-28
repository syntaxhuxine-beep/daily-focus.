import { Link } from 'react-router-dom';
import DashCard from './DashCard';
import { formatMinutes } from '../../lib/stats';

export default function DailyGoal({ minutes, goal }: { minutes: number; goal: number }) {
  const pct = Math.min(Math.round((minutes / goal) * 100), 100);
  const r = 42;
  const c = 2 * Math.PI * r;

  return (
    <DashCard title="Daily focus goal" action={<Link to="/settings" className="text-xs font-medium text-primary hover:underline">Edit</Link>}>
      <div className="flex flex-1 items-center gap-5">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle cx="50" cy="50" r={r} fill="none" strokeWidth="8" className="stroke-muted" />
            <circle
              cx="50" cy="50" r={r} fill="none" strokeWidth="8" strokeLinecap="round"
              className="stroke-primary transition-[stroke-dashoffset] duration-500"
              strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xl font-bold tabular-nums">{pct}%</span>
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold tabular-nums">{formatMinutes(minutes)}</p>
          <p className="text-sm text-muted-foreground">of {formatMinutes(goal)} goal</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {pct >= 100 ? 'Goal reached — great job!' : `${formatMinutes(goal - minutes)} to go`}
          </p>
        </div>
      </div>
    </DashCard>
  );
}
