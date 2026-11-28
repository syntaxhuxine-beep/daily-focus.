import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@project/components/ui/sheet';
import { cn } from '@project/components/lib/utils';
import SidebarNav from './SidebarNav';
import TopBar from './TopBar';
import FloatingMiniTimer from './FloatingMiniTimer';
import { usePreferences } from '../../lib/preferences';
import { NAV_ITEMS } from '../../lib/nav';

const MOBILE_PRIMARY_PATHS = ['/', '/tasks', '/habits', '/focus'];

export default function AppLayout() {
  const { prefs } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-[100dvh] min-w-0 bg-background">
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r bg-sidebar transition-[width] duration-200 lg:block',
          prefs.sidebarCollapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <SidebarNav collapsed={prefs.sidebarCollapsed} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[min(20rem,calc(100vw-2rem))] bg-sidebar p-0">
          <SheetTitle className="sr-only">All Daily Focus sections</SheetTitle>
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobile={() => setMobileOpen(true)} />
        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-3 pb-24 pt-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <nav aria-label="Primary mobile navigation" className="mobile-bottom-nav lg:hidden">
        {MOBILE_PRIMARY_PATHS.map((path) => {
          const item = NAV_ITEMS.find((entry) => entry.path === path);
          if (!item) return null;
          const Icon = item.icon;
          return (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) => cn('mobile-bottom-nav-item', isActive && 'mobile-bottom-nav-item-active')}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              <span>{path === '/habits' ? 'Habits' : path === '/focus' ? 'Focus' : item.label}</span>
            </NavLink>
          );
        })}
        <button type="button" className="mobile-bottom-nav-item" onClick={() => setMobileOpen(true)} aria-label="Open more sections">
          <Menu aria-hidden="true" className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      <FloatingMiniTimer />
    </div>
  );
}
