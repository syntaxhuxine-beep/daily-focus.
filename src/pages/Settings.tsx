import { useState } from 'react';
import { toast } from 'sonner';
import { Card } from '@project/components/ui/card';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Switch } from '@project/components/ui/switch';
import { Button } from '@project/components/ui/button';
import PageHeader from '../components/PageHeader';
import { usePreferences } from '../lib/preferences';

function Row({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <Label htmlFor={id} className="font-medium">{label}</Label>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function Settings() {
  const { prefs, update, reset } = usePreferences();
  const [confirmFullReset, setConfirmFullReset] = useState(false);

  const resetEverything = () => {
    try {
      const keys = [
        'daily-focus:data', 'daily-focus:preferences', 'daily-focus:goals', 'daily-focus:lab',
        'daily-focus:study', 'daily-focus:study-checks', 'daily-focus:study-timer',
        'daily-focus:timer-v4', 'daily-focus:timer-v3', 'daily-focus:timer-v2',
        'daily-focus:achievement-history-v1', 'daily-focus:tasks-last',
        'daily-focus:mini-timer-position', 'daily-focus:mini-timer-size', 'daily-focus:mini-timer-visible',
      ];
      keys.forEach((key) => localStorage.removeItem(key));
      // Notify mounted stores before navigating away, then reload so every store reinitializes from defaults.
      window.dispatchEvent(new CustomEvent('daily-focus:reset-all'));
      toast.success('Daily Focus has been reset');
      window.location.assign(window.location.pathname);
    } catch (error) {
      console.error('Daily Focus reset failed', error);
      toast.error('Could not reset data. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" description="Preferences are saved in this browser." />
      <Card className="p-5 shadow-sm sm:p-6">
        <div className="space-y-2 pb-4">
          <Label htmlFor="name">Display name</Label>
          <Input id="name" placeholder="What should we call you?" maxLength={40} value={prefs.displayName} onChange={(e) => update({ displayName: e.target.value })} />
        </div>
        <div className="space-y-2 pb-4">
          <Label htmlFor="goal">Daily focus goal (minutes)</Label>
          <Input
            id="goal" type="number" min={10} max={960} step={5} className="w-40"
            value={prefs.dailyFocusGoal}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (v >= 1 && v <= 960) update({ dailyFocusGoal: Math.round(v) });
            }}
          />
          <p className="text-sm text-muted-foreground">Used by the daily goal ring on your dashboard.</p>
        </div>
        <div className="divide-y border-t">
          <Row id="darkMode" label="Dark mode" hint="Use a dark theme across the entire app. Your choice is saved in this browser." checked={prefs.darkMode} onChange={(v) => update({ darkMode: v })} />
          <Row id="h24" label="24-hour clock" hint="Show time as 14:30 instead of 2:30 PM." checked={prefs.use24Hour} onChange={(v) => update({ use24Hour: v })} />
          <Row id="secs" label="Show seconds" hint="Include seconds in the top bar clock." checked={prefs.showSeconds} onChange={(v) => update({ showSeconds: v })} />
          <Row id="collapse" label="Compact sidebar" hint="Show only icons in the desktop sidebar." checked={prefs.sidebarCollapsed} onChange={(v) => update({ sidebarCollapsed: v })} />
        </div>
        <div className="flex justify-end border-t pt-4">
          <Button variant="outline" onClick={() => { reset(); toast('Preferences reset'); }}>Reset preferences to defaults</Button>
        </div>
      </Card>

      <Card className="mt-6 border-destructive/40 p-5 shadow-sm sm:p-6">
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-destructive">Danger zone</h2>
          <p className="text-sm text-muted-foreground">
            Start fresh by deleting all Daily Focus data saved in this browser, including tasks, habits and history,
            goals, study planner data, focus sessions, timer settings, achievements, and preferences. This cannot be undone.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">Reset everything</p>
            <p className="text-sm text-muted-foreground">Return Daily Focus to a clean, first-use state.</p>
          </div>
          {!confirmFullReset ? (
            <Button variant="destructive" onClick={() => setConfirmFullReset(true)}>Reset everything</Button>
          ) : (
            <div className="w-full space-y-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 sm:max-w-md">
              <p className="text-sm font-medium">Are you sure? This permanently deletes all Daily Focus data saved in this browser and cannot be undone.</p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" onClick={() => setConfirmFullReset(false)}>Cancel</Button>
                <Button variant="destructive" onClick={resetEverything}>Yes, delete everything</Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
