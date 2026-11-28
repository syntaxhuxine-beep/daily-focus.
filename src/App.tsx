import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from '@project/components/ui/sonner';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import HabitTracker from './pages/HabitTracker';
import TaskTracker from './pages/TaskTracker';
import StudyPlanner from './pages/StudyPlanner';
import Goals from './pages/Goals';
import FocusLab from './pages/FocusLab';
import FocusTimer from './pages/FocusTimer';
import Achievements from './pages/Achievements';
import ComingSoonPage from './pages/ComingSoonPage';
import { PreferencesProvider } from './lib/preferences';
import { DataProvider } from './lib/store';
import { NAV_ITEMS } from './lib/nav';

export default function App() {
  return (
    <PreferencesProvider>
      <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/habits" element={<HabitTracker />} />
            <Route path="/tasks" element={<TaskTracker />} />
            <Route path="/study" element={<StudyPlanner />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/focus-lab" element={<FocusLab />} />
            <Route path="/focus" element={<FocusTimer />} />
            <Route path="/achievements" element={<Achievements />} />
            {NAV_ITEMS.filter((i) => !['/', '/settings', '/habits', '/tasks', '/study', '/goals', '/focus', '/focus-lab', '/achievements'].includes(i.path)).map((item) => (
              <Route key={item.path} path={item.path} element={<ComingSoonPage item={item} />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </DataProvider>
      <Toaster />
    </PreferencesProvider>
  );
}
