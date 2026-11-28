import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { differenceInCalendarDays, format, parseISO, subDays } from 'date-fns';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';
export type WorkSession = { start: string; end: string };
export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  date: string;
  createdAt: string;
  completedAt?: string;
  description?: string;
  categoryId?: string;
  priority?: Priority;
  notes?: string;
  /** Planned times, "HH:mm". Kept separate from actual timing records. */
  plannedStart?: string;
  plannedEnd?: string;
  /** Only used when start/end don't both exist. */
  plannedMinutes?: number;
  sessions?: WorkSession[];
  runningSince?: string;
  actualStart?: string;
  actualEnd?: string;
  order?: number;
  recurrenceId?: string;
};
export type TaskFields = Pick<Task, 'title' | 'description' | 'categoryId' | 'priority' | 'notes' | 'plannedStart' | 'plannedEnd' | 'plannedMinutes'>;
export type RepeatRule = { type: 'daily' | 'weekdays' | 'weekly' | 'monthly' | 'interval'; weekdays?: number[]; every?: number };
export type RecurringTask = { id: string; template: TaskFields; rule: RepeatRule; startDate: string; endDate?: string; exceptions: string[] };
export type TaskCategory = { id: string; name: string; color: string };
export type DayNote = { heading?: string; intention?: string };
export type DailyTarget = { metric: 'tasks' | 'minutes' | 'habits'; value: number };

export type Habit = { id: string; name: string; createdAt: string; category?: string; notes?: string; goal?: number };
export type HabitInput = { name: string; category?: string; notes?: string; goal?: number };
export type HabitLog = { habitId: string; date: string; at: string };
export type FocusSession = { id: string; startedAt: string; endedAt: string; minutes: number };
export type ActiveFocus = { startedAt: string; durationMin: number };

export type AppData = {
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLog[];
  focusSessions: FocusSession[];
  activeFocus: ActiveFocus | null;
  taskCategories: TaskCategory[];
  recurring: RecurringTask[];
  dayNotes: Record<string, DayNote>;
  dailyTarget: DailyTarget;
};

export const CATEGORY_COLORS = ['cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5', 'cat-6', 'cat-7', 'cat-8'];
const DEFAULT_CATEGORIES = ['Content Creation', 'Trading', 'Machine Learning', 'Study', 'Skills', 'Personal Development', 'Reading'];

const EMPTY: AppData = {
  tasks: [], habits: [], habitLogs: [], focusSessions: [], activeFocus: null,
  taskCategories: [], recurring: [], dayNotes: {}, dailyTarget: { metric: 'tasks', value: 5 },
};
const KEY = 'daily-focus:data';

export const dayKey = (d: Date = new Date()) => format(d, 'yyyy-MM-dd');
const uid = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const data: AppData = { ...EMPTY, ...parsed };
    if (!parsed.taskCategories) {
      data.taskCategories = DEFAULT_CATEGORIES.map((name, i) => ({ id: uid(), name, color: CATEGORY_COLORS[i % 8] }));
    }
    return data;
  } catch {
    return EMPTY;
  }
}

export function ruleMatches(r: RecurringTask, key: string) {
  if (key < r.startDate || (r.endDate && key > r.endDate) || r.exceptions.includes(key)) return false;
  const d = parseISO(key);
  const start = parseISO(r.startDate);
  switch (r.rule.type) {
    case 'daily': return true;
    case 'weekdays': return (r.rule.weekdays ?? []).includes(d.getDay());
    case 'weekly': return d.getDay() === start.getDay();
    case 'monthly': return d.getDate() === start.getDate();
    case 'interval': return differenceInCalendarDays(d, start) % Math.max(1, r.rule.every ?? 1) === 0;
  }
}

export const pickFields = (t: Task): TaskFields => ({
  title: t.title, description: t.description, categoryId: t.categoryId, priority: t.priority,
  notes: t.notes, plannedStart: t.plannedStart, plannedEnd: t.plannedEnd, plannedMinutes: t.plannedMinutes,
});
const isUntouched = (t: Task) => t.status !== 'done' && !t.sessions?.length && !t.runningSince;
const prevDay = (key: string) => dayKey(subDays(parseISO(key), 1));
const nextOrder = (tasks: Task[], date: string) =>
  Math.max(0, ...tasks.filter((t) => t.date === date).map((t) => t.order ?? 0)) + 1;

function closeSession(t: Task, now = nowIso()): Task {
  if (!t.runningSince) return t;
  return { ...t, runningSince: undefined, sessions: [...(t.sessions ?? []), { start: t.runningSince, end: now }] };
}

function endFocus(d: AppData, save: boolean): AppData {
  if (!d.activeFocus) return d;
  const start = new Date(d.activeFocus.startedAt);
  const minutes = Math.round(Math.min((Date.now() - start.getTime()) / 60000, d.activeFocus.durationMin));
  const sessions = save && minutes >= 1
    ? [...d.focusSessions, { id: uid(), startedAt: d.activeFocus.startedAt, endedAt: nowIso(), minutes }]
    : d.focusSessions;
  return { ...d, activeFocus: null, focusSessions: sessions };
}

function useDataState() {
  const [data, setData] = useState<AppData>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === KEY && setData(load());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const mapTask = (id: string, fn: (t: Task) => Task) =>
    setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? fn(t) : t)) }));

  return {
    data,
    // ---------- Tasks ----------
    addTask: (input: string | (Partial<TaskFields> & { title: string }), date = dayKey()) => {
      const id = uid();
      const fields = typeof input === 'string' ? { title: input } : input;
      setData((d) => ({
        ...d,
        tasks: [...d.tasks, { id, ...fields, status: 'todo', date, createdAt: nowIso(), order: nextOrder(d.tasks, date) }],
      }));
      return id;
    },
    updateTask: (id: string, patch: Partial<TaskFields>) => mapTask(id, (t) => ({ ...t, ...patch })),
    setTaskStatus: (id: string, status: TaskStatus) =>
      mapTask(id, (t) => {
        const c = status !== 'in_progress' ? closeSession(t) : t;
        return { ...c, status, completedAt: status === 'done' ? nowIso() : undefined };
      }),
    duplicateTask: (id: string) =>
      setData((d) => {
        const t = d.tasks.find((x) => x.id === id);
        if (!t) return d;
        const copy: Task = { id: uid(), ...pickFields(t), status: 'todo', date: t.date, createdAt: nowIso(), order: (t.order ?? 0) + 0.5 };
        return { ...d, tasks: [...d.tasks, copy] };
      }),
    reorderTasks: (ids: string[]) =>
      setData((d) => ({ ...d, tasks: d.tasks.map((t) => (ids.includes(t.id) ? { ...t, order: ids.indexOf(t.id) + 1 } : t)) })),
    /** Recurring: 'single' skips just this day, 'future' ends the series. Past records are always kept. */
    deleteTask: (id: string, scope: 'single' | 'future' = 'single') =>
      setData((d) => {
        const t = d.tasks.find((x) => x.id === id);
        if (!t) return d;
        let tasks = d.tasks.filter((x) => x.id !== id);
        let recurring = d.recurring;
        if (t.recurrenceId) {
          recurring = d.recurring.map((r) => {
            if (r.id !== t.recurrenceId) return r;
            return scope === 'single' ? { ...r, exceptions: [...r.exceptions, t.date] } : { ...r, endDate: prevDay(t.date) };
          });
          if (scope === 'future') {
            tasks = tasks.filter((x) => !(x.recurrenceId === t.recurrenceId && x.date > t.date && isUntouched(x)));
          }
        }
        return { ...d, tasks, recurring };
      }),
    // ---------- Timer ----------
    startTask: (id: string) =>
      setData((d) => {
        const now = nowIso();
        const base = endFocus(d, true); // never run a focus session and a task timer at once
        return {
          ...base,
          tasks: base.tasks.map((t) => {
            if (t.id !== id) return t.runningSince ? closeSession(t, now) : t;
            if (t.runningSince) return t;
            return { ...t, runningSince: now, actualStart: t.actualStart ?? now, status: 'in_progress', completedAt: undefined };
          }),
        };
      }),
    pauseTask: (id: string) => mapTask(id, (t) => closeSession(t)),
    finishTask: (id: string, complete: boolean) =>
      mapTask(id, (t) => {
        const c = closeSession(t);
        const now = nowIso();
        return complete
          ? { ...c, actualEnd: now, status: 'done', completedAt: now }
          : { ...c, actualEnd: now, status: c.sessions?.length ? 'in_progress' : 'todo' };
      }),
    // ---------- Categories ----------
    addCategory: (name: string, color: string) => {
      const id = uid();
      setData((d) => ({ ...d, taskCategories: [...d.taskCategories, { id, name, color }] }));
      return id;
    },
    updateCategory: (id: string, patch: Partial<Omit<TaskCategory, 'id'>>) =>
      setData((d) => ({ ...d, taskCategories: d.taskCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
    deleteCategory: (id: string) =>
      setData((d) => ({
        ...d,
        taskCategories: d.taskCategories.filter((c) => c.id !== id),
        tasks: d.tasks.map((t) => (t.categoryId === id ? { ...t, categoryId: undefined } : t)),
        recurring: d.recurring.map((r) => (r.template.categoryId === id ? { ...r, template: { ...r.template, categoryId: undefined } } : r)),
      })),
    // ---------- Recurring ----------
    setRepeat: (taskId: string, rule: RepeatRule | null) =>
      setData((d) => {
        const t = d.tasks.find((x) => x.id === taskId);
        if (!t) return d;
        const rec = d.recurring.find((r) => r.id === t.recurrenceId);
        let recurring = d.recurring;
        let tasks = d.tasks;
        if (rec) {
          // End the old schedule here; untouched future copies of it go away.
          if (rule && t.date <= rec.startDate) {
            recurring = recurring.map((r) => (r.id === rec.id ? { ...r, rule, template: pickFields(t), endDate: undefined } : r));
            tasks = tasks.filter((x) => !(x.recurrenceId === rec.id && x.date > t.date && isUntouched(x)));
            return { ...d, recurring, tasks };
          }
          recurring = recurring.map((r) => (r.id === rec.id ? { ...r, endDate: rule ? prevDay(t.date) : t.date } : r));
          tasks = tasks.filter((x) => !(x.recurrenceId === rec.id && x.date > t.date && isUntouched(x)));
        }
        if (!rule) return { ...d, recurring, tasks };
        const id = uid();
        recurring = [...recurring, { id, template: pickFields(t), rule, startDate: t.date, exceptions: [] }];
        tasks = tasks.map((x) => (x.id === taskId ? { ...x, recurrenceId: id } : x));
        return { ...d, recurring, tasks };
      }),
    applyToSeries: (taskId: string, scope: 'future' | 'all') =>
      setData((d) => {
        const t = d.tasks.find((x) => x.id === taskId);
        const rec = d.recurring.find((r) => r.id === t?.recurrenceId);
        if (!t || !rec) return d;
        const template = pickFields(t);
        if (scope === 'all' || t.date <= rec.startDate) {
          return {
            ...d,
            recurring: d.recurring.map((r) => (r.id === rec.id ? { ...r, template } : r)),
            tasks: d.tasks.map((x) =>
              x.recurrenceId === rec.id && x.id !== t.id && isUntouched(x) && (scope === 'all' || x.date >= t.date)
                ? { ...x, ...template } : x
            ),
          };
        }
        const id = uid();
        return {
          ...d,
          recurring: [
            ...d.recurring.map((r) => (r.id === rec.id ? { ...r, endDate: prevDay(t.date) } : r)),
            { id, template, rule: rec.rule, startDate: t.date, endDate: rec.endDate, exceptions: rec.exceptions.filter((e) => e >= t.date) },
          ],
          tasks: d.tasks.map((x) => {
            if (x.recurrenceId !== rec.id || x.date < t.date) return x;
            return x.id !== t.id && isUntouched(x) ? { ...x, ...template, recurrenceId: id } : { ...x, recurrenceId: id };
          }),
        };
      }),
    /** Creates one stored occurrence per (schedule, date). Stable ids make this safe to call repeatedly. */
    ensureOccurrences: (keys: string[]) =>
      setData((d) => {
        const added: Task[] = [];
        const all = () => [...d.tasks, ...added];
        for (const r of d.recurring) {
          for (const key of keys) {
            if (!ruleMatches(r, key)) continue;
            const id = `${r.id}:${key}`;
            if (all().some((t) => t.id === id || (t.recurrenceId === r.id && t.date === key))) continue;
            added.push({ id, ...r.template, status: 'todo', date: key, createdAt: nowIso(), recurrenceId: r.id, order: nextOrder(all(), key) });
          }
        }
        return added.length ? { ...d, tasks: all() } : d;
      }),
    // ---------- Day notes & target ----------
    setDayNote: (date: string, patch: DayNote) =>
      setData((d) => ({ ...d, dayNotes: { ...d.dayNotes, [date]: { ...d.dayNotes[date], ...patch } } })),
    setDailyTarget: (dailyTarget: DailyTarget) => setData((d) => ({ ...d, dailyTarget })),
    // ---------- Habits ----------
    addHabit: (input: string | HabitInput) => {
      const fields = typeof input === 'string' ? { name: input } : input;
      setData((d) => ({ ...d, habits: [...d.habits, { id: uid(), createdAt: nowIso(), ...fields }] }));
    },
    updateHabit: (id: string, patch: HabitInput) =>
      setData((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
    moveHabit: (id: string, dir: -1 | 1) =>
      setData((d) => {
        const i = d.habits.findIndex((h) => h.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= d.habits.length) return d;
        const habits = [...d.habits];
        [habits[i], habits[j]] = [habits[j], habits[i]];
        return { ...d, habits };
      }),
    deleteHabit: (id: string) =>
      setData((d) => ({ ...d, habits: d.habits.filter((h) => h.id !== id), habitLogs: d.habitLogs.filter((l) => l.habitId !== id) })),
    toggleHabit: (habitId: string, date = dayKey()) =>
      setData((d) => {
        const exists = d.habitLogs.some((l) => l.habitId === habitId && l.date === date);
        return {
          ...d,
          habitLogs: exists
            ? d.habitLogs.filter((l) => !(l.habitId === habitId && l.date === date))
            : [...d.habitLogs, { habitId, date, at: nowIso() }],
        };
      }),
    // ---------- Focus ----------
    startFocus: (durationMin: number) =>
      setData((d) => {
        const now = nowIso();
        return { ...d, tasks: d.tasks.map((t) => closeSession(t, now)), activeFocus: { startedAt: now, durationMin } };
      }),
    stopFocus: (save: boolean) => setData((d) => endFocus(d, save)),
    /** Focus Lab: record a finished session (idempotent by id). */
    addFocusSession: (s: FocusSession) =>
      setData((d) => (d.focusSessions.some((x) => x.id === s.id) ? d : { ...d, focusSessions: [...d.focusSessions, s] })),
    /** Focus Lab single-tasking: time is stored on the task only, so it is never counted twice. */
    logTaskSession: (id: string, start: string, end: string, complete: boolean) =>
      mapTask(id, (t) => {
        if (t.sessions?.some((s) => s.start === start)) return t;
        const base = { ...t, sessions: [...(t.sessions ?? []), { start, end }], actualStart: t.actualStart ?? start };
        return complete ? { ...base, status: 'done', completedAt: end, actualEnd: end } : { ...base, status: t.status === 'done' ? 'done' : 'in_progress' };
      }),
  };
}

type Store = ReturnType<typeof useDataState>;
const StoreContext = createContext<Store | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const store = useDataState();
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside DataProvider');
  return ctx;
}
