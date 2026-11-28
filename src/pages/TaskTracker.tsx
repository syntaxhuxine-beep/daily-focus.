import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, CalendarRange, LayoutDashboard, LineChart, NotebookPen } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import DiaryHeader from '../components/tasks/DiaryHeader';
import DayStatsStrip from '../components/tasks/DayStatsStrip';
import DailyPlanner from '../components/tasks/DailyPlanner';
import WeekView from '../components/tasks/WeekView';
import MonthView from '../components/tasks/MonthView';
import Insights from '../components/tasks/Insights';
import TaskOverview from '../components/tasks/TaskOverview';
import { useNow } from '../components/layout/LiveClock';
import { dayKey } from '../lib/store';

type View = 'overview' | 'day' | 'week' | 'month' | 'insights';
const VIEWS: [View, string, typeof NotebookPen][] = [
  ['overview', 'Dashboard', LayoutDashboard], ['day', 'Daily planner', NotebookPen], ['week', 'Week', CalendarRange], ['month', 'Month', CalendarDays], ['insights', 'Insights', LineChart],
];
const LAST_KEY = 'daily-focus:tasks-last';
const isDate = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

export default function TaskTracker() {
  const now = useNow(30_000);
  const [params, setParams] = useSearchParams();
  const last = (() => { try { return JSON.parse(localStorage.getItem(LAST_KEY) ?? '{}'); } catch { return {}; } })();
  const view = (params.get('view') ?? last.view ?? 'overview') as View;
  const today = dayKey(now);
  const date = isDate(params.get('date')) ? params.get('date')! : last.savedOn === today && isDate(last.date) ? last.date : today;

  useEffect(() => {
    localStorage.setItem(LAST_KEY, JSON.stringify({ view, date, savedOn: dayKey() }));
  }, [view, date]);

  const go = (next: { view?: View; date?: string }) =>
    setParams({ view: next.view ?? view, date: next.date ?? date }, { replace: !next.view });
  const openDay = (k: string) => go({ view: 'day', date: k });

  return (
    <div className="space-y-6">
      <nav className="flex gap-1 overflow-x-auto border-b" aria-label="Task views">
        {VIEWS.map(([v, label, Icon]) => (
          <button key={v} type="button" onClick={() => go({ view: v })}
            className={cn('-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 pb-2.5 pt-1 text-sm font-medium transition-colors',
              view === v ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </nav>

      {view === 'overview' && <TaskOverview now={now} onOpenDay={openDay} />}
      {view === 'day' && (
        <div className="mx-auto max-w-4xl space-y-5">
          <DiaryHeader date={date} onDate={(k) => go({ date: k })} now={now} />
          <DayStatsStrip date={date} now={now} />
          <DailyPlanner date={date} />
        </div>
      )}
      {view === 'week' && <WeekView anchor={date} onAnchor={(k) => go({ date: k })} onOpenDay={openDay} now={now} />}
      {view === 'month' && <MonthView anchor={date} onAnchor={(k) => go({ date: k })} onOpenDay={openDay} now={now} />}
      {view === 'insights' && <Insights now={now} onOpenDay={openDay} />}
    </div>
  );
}
