import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Preferences = {
  displayName: string;
  use24Hour: boolean;
  showSeconds: boolean;
  sidebarCollapsed: boolean;
  dailyFocusGoal: number;
  groupTasks: boolean;
  collapsedGroups: string[];
  darkMode: boolean;
};

const DEFAULTS: Preferences = {
  displayName: '',
  use24Hour: false,
  showSeconds: true,
  sidebarCollapsed: false,
  dailyFocusGoal: 120,
  groupTasks: false,
  collapsedGroups: [],
  darkMode: false,
};

const STORAGE_KEY = 'daily-focus:preferences';

type Ctx = {
  prefs: Preferences;
  update: (patch: Partial<Preferences>) => void;
  reset: () => void;
};

const PreferencesContext = createContext<Ctx | null>(null);

function load(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.darkMode);
    document.documentElement.style.colorScheme = prefs.darkMode ? 'dark' : 'light';
  }, [prefs.darkMode]);

  const value: Ctx = {
    prefs,
    update: (patch) => setPrefs((p) => ({ ...p, ...patch })),
    reset: () => setPrefs(DEFAULTS),
  };

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider');
  return ctx;
}
