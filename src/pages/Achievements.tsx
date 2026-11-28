import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock3, Flame, Goal, LockKeyhole, Search, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { format, subDays, startOfWeek, startOfMonth } from 'date-fns';
import PageHeader from '../components/PageHeader';
import { useStore, dayKey } from '../lib/store';
import { actualMinutes } from '../lib/taskUtils';
import { useLab, isFocus } from '../lib/labStore';
import { useGoals } from '../lib/goalStore';
import { useStudyDay } from '../lib/studyStore';

type Category = 'Consistency' | 'Focus Sessions' | 'Total Focus Time' | 'Daily Tasks' | 'Habits' | 'Study' | 'Goals' | 'Time Management' | 'Personal Growth' | 'Special Milestones';
type Achievement = { id: string; title: string; description: string; category: Category; target: number; progress: number; unit: string; icon: typeof Trophy; accent: string; condition: string };
type Earned = { id: string; earnedAt: string };
const HISTORY_KEY = 'daily-focus:achievement-history-v1';
const categories: Category[] = ['Consistency', 'Focus Sessions', 'Total Focus Time', 'Daily Tasks', 'Habits', 'Study', 'Goals', 'Time Management', 'Personal Growth', 'Special Milestones'];
const levels = [
  { name: 'Beginner', hours: 0 }, { name: 'Apprentice', hours: 10 }, { name: 'Scholar', hours: 50 },
  { name: 'Expert', hours: 150 }, { name: 'Master', hours: 400 }, { name: 'Grandmaster', hours: 1000 }, { name: 'Legend', hours: 2500 },
];
const pct = (n: number, t: number) => t > 0 ? Math.min(100, Math.round(n / t * 100)) : 0;
const readHistory = (): Earned[] => { try { const v = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

export default function Achievements() {
  const { data } = useStore();
  const lab = useLab();
  const { goals } = useGoals();
  const { all: studyDays } = useStudyDay(dayKey());
  const [history, setHistory] = useState<Earned[]>(readHistory);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All' | 'Unlocked' | 'Locked' | 'Nearly Complete'>('All');
  const [category, setCategory] = useState<Category | 'All categories'>('All categories');
  const [showHistory, setShowHistory] = useState(false);

  const taskCount = data.tasks.filter(t => t.status === 'done' && !!t.completedAt).length;
  const habitEntries = data.habitLogs.filter(l => data.habits.some(h => h.id === l.habitId) && l.date <= dayKey()).length;
  const validLab = lab.sessions.filter(s => s.completed && isFocus(s) && s.actualSec >= 60 && new Date(s.endedAt).getTime() <= Date.now());
  const validFocus = data.focusSessions.filter(s => s.minutes > 0 && new Date(s.endedAt).getTime() <= Date.now());
  const sessionMinutes = validFocus.reduce((n,s)=>n+s.minutes,0) + validLab.reduce((n,s)=>n+s.actualSec/60,0);
  const focusCount = validFocus.length + validLab.length;
  const longest = Math.max(0, ...validFocus.map(s=>s.minutes), ...validLab.map(s=>s.actualSec/60));
  const taskMinutes = data.tasks.reduce((n,t)=>n+actualMinutes(t),0);
  const focusHours = Math.floor((sessionMinutes + taskMinutes) / 60);
  const studyMinutes = Object.values(studyDays).reduce((n, d) => n + Math.max(0, Number(d.studyMinutes) || 0), 0);
  const studySessionCount = Object.values(studyDays).reduce((n,d)=>n+Object.values(d.scheduleDone || {}).filter(Boolean).length,0);
  const completedGoals = goals.filter(g=>g.status==='done').length;
  const createdGoals = goals.length;
  const today = dayKey();
  const productive = (key: string) => {
    const tasksDone = data.tasks.filter(t=>t.date===key && t.status==='done' && !!t.completedAt).length;
    const focusMin = validFocus.filter(s=>dayKey(new Date(s.endedAt))===key).reduce((n,s)=>n+s.minutes,0)
      + validLab.filter(s=>dayKey(new Date(s.endedAt))===key).reduce((n,s)=>n+s.actualSec/60,0);
    const habits = data.habitLogs.filter(l=>l.date===key && data.habits.some(h=>h.id===l.habitId)).length;
    const target=data.dailyTarget;
    return target.metric==='tasks' ? tasksDone>=target.value : target.metric==='minutes' ? focusMin>=target.value : habits>=target.value;
  };
  let streak = 0;
  for (let d=subDays(new Date(), 0); dayKey(d)<=today && productive(dayKey(d)); d=subDays(d,-1)) { streak++; if(streak>366) break; }
  if (!streak && !productive(today)) {
    for (let d=subDays(new Date(),1); productive(dayKey(d)); d=subDays(d,1)) { streak++; if(streak>366) break; }
  }
  const weekUnlocks = history.filter(h=>h.earnedAt>=dayKey(startOfWeek(new Date(),{weekStartsOn:1}))).length;
  const monthUnlocks = history.filter(h=>h.earnedAt>=dayKey(startOfMonth(new Date()))).length;

  const achievements = useMemo<Achievement[]>(() => {
    const make = (id:string,title:string,description:string,cat:Category,target:number,progress:number,unit:string,icon:typeof Trophy,accent:string,condition:string):Achievement => ({id,title,description,category:cat,target,progress:Math.min(target,Math.max(0,progress)),unit,icon,accent,condition});
    const out:Achievement[]=[];
    const milestone=(id:string,title:string,desc:string,cat:Category,target:number,progress:number,unit:string,icon:typeof Trophy,accent:string)=>out.push(make(id,title,desc,cat,target,progress,unit,icon,accent,desc));
    [[1,'First Focus'],[10,'Getting Started'],[50,'Session Regular'],[100,'Century'],[250,'Quarter Thousand'],[500,'Dedicated'],[1000,'Four Figures']].forEach(([n,label])=>milestone('sessions-'+n,label as string,'Complete '+n+' focus sessions.','Focus Sessions',Number(n),focusCount,'sessions',Zap,'blue'));
    [[60,'Deep Focus'],[120,'Focus Marathon'],[180,'Three Hours Deep'],[300,'The Long Haul'],[480,'A Full Working Day']].forEach(([n,label])=>milestone('duration-'+n,label as string,'Complete a single focus session lasting at least '+(Number(n)>=60?Number(n)/60+' hour'+(Number(n)>=120?'s':'') : n+' minutes')+'.','Focus Sessions',Number(n),longest,'minutes',Clock3,'cyan'));
    [[60,'First Hour'],[300,'Five Hours'],[600,'Ten Hours'],[1440,'One Full Day'],[3000,'Fifty Hours'],[6000,'One Hundred Hours'],[30000,'Five Hundred Hours'],[60000,'One Thousand Hours']].forEach(([n,label])=>milestone('total-'+n,label as string,'Accumulate '+(Number(n)/60)+' focused hours across valid records.','Total Focus Time',Number(n),sessionMinutes+taskMinutes,'minutes',Clock3,'purple'));
    [[1,'First Step'],[10,'Getting Things Done'],[50,'Productive'],[100,'Task Machine'],[250,'Two Hundred Fifty'],[500,'Five Hundred'],[1000,'One Thousand Tasks']].forEach(([n,label])=>milestone('tasks-'+n,label as string,'Complete '+n+' distinct tasks.','Daily Tasks',Number(n),taskCount,'tasks',CheckCircle2,'blue'));
    [[1,'First Habit'],[10,'Habit Builder'],[100,'Habit in Motion'],[500,'Habit Champion']].forEach(([n,label])=>milestone('habits-'+n,label as string,'Record '+n+' valid habit check-ins.','Habits',Number(n),habitEntries,'entries',Flame,'teal'));
    [[300,'First Five Study Hours'],[1500,'Twenty-Five Study Hours'],[6000,'One Hundred Study Hours']].forEach(([n,label])=>milestone('study-min-'+n,label as string,'Record '+Number(n)/60+' study hours.','Study',Number(n),studyMinutes,'minutes',BookOpen,'blue'));
    [[1,'First Study Session'],[5,'Five Study Sessions'],[25,'Twenty-Five Study Sessions'],[100,'One Hundred Study Sessions']].forEach(([n,label])=>milestone('study-sessions-'+n,label as string,'Complete '+n+' planned study blocks.','Study',Number(n),studySessionCount,'sessions',BookOpen,'blue'));
    [[1,'Goal Setter'],[3,'Three Goals Done'],[5,'Five Goals Done']].forEach(([n,label])=>milestone('goals-'+n,label as string,'Complete '+n+' goals.','Goals',Number(n),completedGoals,'goals',Target,'purple'));
    milestone('consistency-3','Three-Day Rhythm','Meet your configured daily target for 3 consecutive days.','Consistency',3,streak,'days',Flame,'amber');
    milestone('consistency-7','One-Week Streak','Meet your configured daily target for 7 consecutive days.','Consistency',7,streak,'days',Flame,'amber');
    milestone('consistency-14','Fortnight','Meet your configured daily target for 14 consecutive days.','Consistency',14,streak,'days',Flame,'amber');
    milestone('consistency-30','Monthly Consistency','Meet your configured daily target for 30 consecutive days.','Consistency',30,streak,'days',Flame,'amber');
    milestone('pomodoro-1','Pomodoro Starter','Complete one Pomodoro focus session.','Time Management',1,validLab.filter(s=>s.technique==='pomodoro').length,'sessions',Zap,'cyan');
    milestone('pomodoro-25','Pomodoro Pro','Complete 25 Pomodoro focus sessions.','Time Management',25,validLab.filter(s=>s.technique==='pomodoro').length,'sessions',Zap,'cyan');
    milestone('personal-reader','Reader','Complete a task in the Reading category.','Personal Growth',1,data.tasks.filter(t=>t.status==='done'&&data.taskCategories.some(c=>c.id===t.categoryId&&/read/i.test(c.name))).length,'tasks',BookOpen,'blue');
    milestone('special-first-day','First Productive Day','Meet your configured daily target on at least one recorded day.','Special Milestones',1,[...new Set([...data.tasks.filter(t=>t.status==='done').map(t=>t.date),...data.habitLogs.map(l=>l.date),...validFocus.map(s=>dayKey(new Date(s.endedAt)))])].filter(productive).length,'days',Trophy,'amber');
    return out;
  }, [focusCount,longest,sessionMinutes,taskMinutes,taskCount,habitEntries,studyMinutes,studySessionCount,completedGoals,streak,data.tasks,data.habitLogs,data.habits,data.taskCategories,data.dailyTarget,validLab,validFocus]);

  const currentEarned = achievements.filter(a=>a.progress>=a.target).map(a=>a.id);
  useEffect(()=>{
    const existing=readHistory();
    const known=new Set(existing.map(x=>x.id));
    const newly=currentEarned.filter(id=>!known.has(id));
    if(!newly.length)return;
    const next=[...existing,...newly.map(id=>({id,earnedAt:today}))];
    localStorage.setItem(HISTORY_KEY,JSON.stringify(next));
    setHistory(next);
  },[currentEarned.join('|'),today]);

  const earnedIds=new Set([...history.map(h=>h.id),...currentEarned]);
  const unlocked=achievements.filter(a=>earnedIds.has(a.id)).length;
  const currentLevelIndex=Math.max(0,levels.reduce((best,l,i)=>focusHours>=l.hours?i:best,0));
  const level=levels[currentLevelIndex], nextLevel=levels[currentLevelIndex+1];
  const levelProgress=nextLevel?pct(focusHours-level.hours,nextLevel.hours-level.hours):100;
  const visible=achievements.filter(a=>(category==='All categories'||a.category===category)&&a.title.toLowerCase().includes(query.toLowerCase())&&(filter==='All'||(filter==='Unlocked'?earnedIds.has(a.id):filter==='Locked'?!earnedIds.has(a.id):!earnedIds.has(a.id)&&a.progress/a.target>=0.7))).sort((a,b)=>Number(earnedIds.has(b.id))-Number(earnedIds.has(a.id))||Number(b.progress/b.target>=0.7)-Number(a.progress/a.target>=0.7)||b.progress/b.target-a.progress/a.target);
  const nextUp=achievements.filter(a=>!earnedIds.has(a.id)&&a.progress<a.target).sort((a,b)=>b.progress/b.target-a.progress/a.target).slice(0,3);
  const labelDate=(v:string)=>{try{return format(new Date(v+'T12:00:00'),'MMM d, yyyy')}catch{return v}};
  return <div className="space-y-6">
    <PageHeader title="Achievements" description="Real milestones earned through the work you complete.">
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span className="rounded-full border px-3 py-1.5">{unlocked} of {achievements.length} unlocked</span>
        <span className="rounded-full border px-3 py-1.5">{pct(unlocked,achievements.length)}% complete</span>
      </div>
    </PageHeader>
    {history.length>0&&<div className="flex items-center gap-3 rounded-xl border border-emerald-900 bg-emerald-950/40 px-4 py-3 text-sm"><Sparkles className="h-5 w-5 text-emerald-400"/><div><p className="font-medium text-emerald-300">Achievement progress saved</p><p className="text-muted-foreground">{history.length} milestone records preserved in your achievement history.</p></div></div>}
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="flex gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/40 text-purple-400"><Trophy className="h-5 w-5"/></div><div><p className="text-xs uppercase tracking-wide text-muted-foreground">Current level</p><h2 className="mt-1 text-2xl font-semibold">Level {currentLevelIndex+1} · {level.name}</h2><p className="mt-2 max-w-xl text-sm text-muted-foreground">Levels use verified recorded focus time. Each named tier begins at its listed hour threshold.</p><p className="mt-3 text-sm">{nextLevel?<>Next tier: <span className="font-medium">{nextLevel.name}</span> at {nextLevel.hours}h</>: 'Highest named tier reached'} <span className="text-muted-foreground">· {nextLevel?Math.max(0,nextLevel.hours-focusHours)+'h remaining':'Max tier'}</span></p></div></div>
        <div className="min-w-44 rounded-xl border p-3"><p className="text-xs text-muted-foreground">VERIFIED FOCUSED TIME</p><p className="mt-1 text-2xl font-medium">{focusHours}h</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-purple-500" style={{width:levelProgress+'%'}}/></div><p className="mt-1 text-right text-xs text-muted-foreground">{nextLevel?levelProgress+'% to next level':'100%'}</p></div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">{levels.map((l,i)=><div key={l.name} className={'rounded-xl border p-3 '+(i===currentLevelIndex?'border-purple-500 bg-purple-500/5':'opacity-75')}><p className="flex items-center gap-1.5 text-xs font-semibold">{i<=currentLevelIndex?<CheckCircle2 className="h-3.5 w-3.5 text-emerald-400"/>:<LockKeyhole className="h-3.5 w-3.5 text-muted-foreground"/>}{l.name}</p><p className="mt-1 text-xs text-muted-foreground">Level {i+1} · {l.hours.toLocaleString()}h</p></div>)}</div>
    </section>
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {[['Focus sessions',focusCount,Zap],['Tasks completed',taskCount,CheckCircle2],['Habit entries',habitEntries,Flame],['Study time',Math.round(studyMinutes/60)+'h',BookOpen],['Goals completed',completedGoals,Target],['Unlocked this month',monthUnlocks,Sparkles]].map(([label,value,Icon])=><div key={String(label)} className="rounded-xl border bg-card p-4"><div className="mb-2 text-muted-foreground">{typeof Icon==='function'?<Icon className="h-4 w-4"/>:null}</div><p className="text-xl font-semibold">{String(value)}</p><p className="mt-1 text-xs text-muted-foreground">{String(label)}</p></div>)}
    </section>
    <section className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-semibold">Next achievements</h2><p className="text-xs text-muted-foreground">Closest milestones based on saved activity.</p></div><span className="text-xs text-muted-foreground">{weekUnlocks} unlocked this week</span></div>
      <div className="grid gap-3 md:grid-cols-3">{nextUp.map(a=><div key={a.id} className="rounded-lg border p-3"><div className="flex items-start justify-between gap-2"><p className="text-sm font-medium">{a.title}</p><span className="text-xs text-muted-foreground">{pct(a.progress,a.target)}%</span></div><p className="mt-1 text-xs text-muted-foreground">{Math.max(0,a.target-a.progress)} {a.unit} remaining</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-purple-500" style={{width:pct(a.progress,a.target)+'%'}}/></div><p className="mt-2 text-xs text-muted-foreground">{a.condition}</p></div>)}</div>
    </section>
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search achievements..." className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"/></div><div className="flex flex-wrap gap-1.5">{(['All','Unlocked','Locked','Nearly Complete'] as const).map(f=><button key={f} onClick={()=>setFilter(f)} className={'rounded-lg border px-3 py-2 text-xs '+(filter===f?'bg-accent text-foreground':'text-muted-foreground hover:text-foreground')}>{f}</button>)}</div></div>
      <div className="flex flex-wrap gap-1.5"><button onClick={()=>setCategory('All categories')} className={'rounded-full border px-3 py-1.5 text-xs '+(category==='All categories'?'border-purple-500 text-foreground':'text-muted-foreground')}>All categories</button>{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={'rounded-full border px-3 py-1.5 text-xs '+(category===c?'border-purple-500 text-foreground':'text-muted-foreground')}>{c}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{visible.map(a=>{const earned=earnedIds.has(a.id);const Icon=a.icon;return <article key={a.id} className="rounded-xl border bg-card p-4 transition-colors hover:border-muted-foreground/40"><div className="flex items-start justify-between gap-3"><div className={'flex h-9 w-9 items-center justify-center rounded-lg border '+(earned?'border-emerald-800 bg-emerald-950/40 text-emerald-400':a.accent==='purple'?'border-purple-500/40 text-purple-400':a.accent==='amber'?'border-amber-500/40 text-amber-400':a.accent==='teal'?'border-teal-500/40 text-teal-400':'border-sky-500/40 text-sky-400')}><Icon className="h-4 w-4"/></div><span className={'rounded-full border px-2 py-1 text-[10px] font-medium uppercase tracking-wide '+(earned?'border-emerald-900 text-emerald-400':'text-muted-foreground')}>{earned?'Unlocked':'Locked'}</span></div><h3 className="mt-3 text-sm font-semibold">{a.title}</h3><p className="mt-1 min-h-9 text-xs leading-5 text-muted-foreground">{a.description}</p><div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground"><span>{Math.floor(a.progress).toLocaleString()} / {a.target.toLocaleString()} {a.unit}</span><span>{pct(a.progress,a.target)}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className={'h-full rounded-full '+(earned?'bg-emerald-400':'bg-purple-500')} style={{width:pct(a.progress,a.target)+'%'}}/></div><p className="mt-2 text-[10px] text-muted-foreground">{a.category}</p></article>})}</div>
      {!visible.length&&<div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No achievements match these filters.</div>}
    </section>
    <section className="rounded-xl border bg-card p-4"><button onClick={()=>setShowHistory(v=>!v)} className="flex w-full items-center justify-between text-left"><div><h2 className="font-semibold">Achievement history</h2><p className="text-xs text-muted-foreground">Chronological record of unlocked milestones.</p></div><span className="text-xs text-muted-foreground">{showHistory?'Hide':'View history'} · {history.length}</span></button>{showHistory&&<div className="mt-4 divide-y">{[...history].sort((a,b)=>b.earnedAt.localeCompare(a.earnedAt)).map(h=>{const a=achievements.find(x=>x.id===h.id);return <div key={h.id} className="flex items-center justify-between gap-3 py-3 text-sm"><div className="flex items-center gap-2"><Trophy className="h-4 w-4 text-emerald-400"/><div><p className="font-medium">{a?.title??h.id}</p><p className="text-xs text-muted-foreground">{a?.category??'Previously recorded achievement'}</p></div></div><span className="shrink-0 text-xs text-muted-foreground">{labelDate(h.earnedAt)}</span></div>})}{!history.length&&<p className="py-4 text-sm text-muted-foreground">No saved unlock history yet.</p>}</div>}</section>
    <p className="text-xs text-muted-foreground">Progress is calculated from records currently available in Daily Focus. Missing historical records are not reconstructed. Study achievements use recorded study minutes and completed schedule checkboxes; other study features without a completed-session log are not counted.</p>
  </div>;
}
