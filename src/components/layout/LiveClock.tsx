import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { usePreferences } from '../../lib/preferences';

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export default function LiveClock() {
  const now = useNow();
  const { prefs } = usePreferences();
  const pattern = `${prefs.use24Hour ? 'HH:mm' : 'h:mm'}${prefs.showSeconds ? ':ss' : ''}${prefs.use24Hour ? '' : ' a'}`;
  return (
    <span className="rounded-lg border bg-card px-3 py-1.5 font-mono text-sm font-semibold tabular-nums">
      {format(now, pattern)}
    </span>
  );
}
