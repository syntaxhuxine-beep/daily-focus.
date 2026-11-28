import { format } from 'date-fns';
import { CheckCircle2, Clock, Flame, Repeat } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/dashboard/StatCard';
import WeeklyChart from '../components/dashboard/WeeklyChart';
import FocusQuickStart from '../components/dashboard/FocusQuickStart';
import DailyGoal from '../components/dashboard/DailyGoal';
import TodayTasks from '../components/dashboard/TodayTasks';
import TodayHabits from '../components/dashboard/TodayHabits';
import RecentActivity from '../components/dashboard/RecentActivity';
import ProductivityInsights from '../components/dashboard/ProductivityInsights';
import BodyEnergyOverview from '../components/dashboard/BodyEnergyOverview';
import { useNow } from '../components/layout/LiveClock';
import { usePreferences } from '../lib/preferences';
import { useStore } from '../lib/store';
import { formatMinutes, habitStreak, todayStats } from '../lib/stats';

function greeting(hour: number) {
  if (hour < 5) return 'Working late';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const now = useNow(30_000);
  const { prefs } = usePreferences();
  const { data } = useStore();
  const s = todayStats(data, now);
  const streak = habitStreak(data, now);
  const name = prefs.displayName || '';
  const goalPct = Math.min(Math.round((s.focusMinutes / prefs.dailyFocusGoal) * 100), 100);

  return (
    <div className="space-y-6">
      <PageHeader title={`${greeting(now.getHours())}${name ? `, ${name}` : ''}`} description={format(now, 'EEEE, MMMM d, yyyy')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Task completion" value={`${s.taskPct}%`} percent={s.taskPct} icon={CheckCircle2}
          hint={s.tasksTotal ? `${s.tasksDone} of ${s.tasksTotal} tasks completed` : 'No tasks planned today'} />
        <StatCard label="Habit completion" value={`${s.habitPct}%`} percent={s.habitPct} icon={Repeat}
          hint={s.habitsTotal ? `${s.habitsDone} of ${s.habitsTotal} habits done` : 'No habits set up yet'} />
        <StatCard label="Focused today" value={formatMinutes(s.focusMinutes)} percent={goalPct} icon={Clock}
          hint={`${goalPct}% of daily goal`} />
        <StatCard label="Habit streak" value={`${streak} ${streak === 1 ? 'day' : 'days'}`} percent={Math.min((streak / 7) * 100, 100)} icon={Flame}
          hint={streak ? 'Keep it going!' : 'Check off a habit to start'} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><WeeklyChart now={now} /></div>
        <div className="grid gap-4">
          <FocusQuickStart />
          <DailyGoal minutes={s.focusMinutes} goal={prefs.dailyFocusGoal} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <TodayTasks />
        <TodayHabits />
        <div className="md:col-span-2 xl:col-span-1"><RecentActivity /></div>
      </div>

      <BodyEnergyOverview />
      <ProductivityInsights />
    </div>
  );
}
