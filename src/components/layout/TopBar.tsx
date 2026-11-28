import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CalendarDays, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Avatar, AvatarFallback } from '@project/components/ui/avatar';
import LiveClock from './LiveClock';
import { usePreferences } from '../../lib/preferences';

export default function TopBar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { prefs, update } = usePreferences();
  const name = prefs.displayName || 'You';
  const today = new Date();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMobile} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:inline-flex"
        onClick={() => update({ sidebarCollapsed: !prefs.sidebarCollapsed })}
        aria-label="Toggle sidebar"
      >
        {prefs.sidebarCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </Button>
      <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4 shrink-0" />
        <span className="hidden truncate sm:inline">{format(today, 'EEEE, MMMM d, yyyy')}</span>
        <span className="truncate sm:hidden">{format(today, 'EEE, MMM d')}</span>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <LiveClock />
        <Link to="/settings" aria-label="Profile and settings" className="rounded-full focus-visible:ring-2 focus-visible:ring-ring">
          <Avatar className="h-9 w-9 border">
            <AvatarFallback className="bg-accent text-sm font-semibold text-accent-foreground">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}
