import {
  LayoutDashboard,
  Repeat,
  ListChecks,
  BookOpen,
  Target,
  Timer,
  Trophy,
  FlaskConical,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, description: 'Your day at a glance.' },
  { label: 'Habit Tracker', path: '/habits', icon: Repeat, description: 'Build streaks with daily check-ins.' },
  { label: 'Daily Tasks', path: '/tasks', icon: ListChecks, description: 'Your daily planner, calendar and task insights.' },
  { label: 'Study Planner', path: '/study', icon: BookOpen, description: 'Schedule subjects and study blocks.' },
  { label: 'Goals', path: '/goals', icon: Target, description: 'Set long-term goals and milestones.' },
  { label: 'Focus Timer', path: '/focus', icon: Timer, description: 'Pomodoro sessions to stay in flow.' },
  { label: 'Focus Lab', path: '/focus-lab', icon: FlaskConical, description: 'Practice focus, calm your mind and reset your space.' },
  { label: 'Achievements', path: '/achievements', icon: Trophy, description: 'Badges earned along the way.' },
  { label: 'Settings', path: '/settings', icon: Settings, description: 'Personalise your workspace.' },
];
