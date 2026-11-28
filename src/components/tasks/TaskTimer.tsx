import { useState } from 'react';
import { Check, Pause, Play, RotateCcw, Square } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@project/components/ui/alert-dialog';
import { cn } from '@project/components/lib/utils';
import { useNow } from '../layout/LiveClock';
import { useStore, type Task } from '../../lib/store';
import { elapsedMs, fmtClock, taskState } from '../../lib/taskUtils';

function LiveElapsed({ task }: { task: Task }) {
  const now = useNow(1000);
  return <>{fmtClock(elapsedMs(task, now.getTime()))}</>;
}

export function ElapsedTime({ task, className }: { task: Task; className?: string }) {
  const running = !!task.runningSince;
  return (
    <span className={cn('font-mono tabular-nums', running && 'text-primary', className)}>
      {running ? <LiveElapsed task={task} /> : fmtClock(elapsedMs(task))}
    </span>
  );
}

export default function TaskTimer({ task }: { task: Task }) {
  const { startTask, pauseTask, finishTask, setTaskStatus } = useStore();
  const [confirm, setConfirm] = useState(false);
  const state = taskState(task);
  const btn = 'h-7 gap-1 px-2.5 text-xs';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {state === 'done' && (
        <Button variant="outline" size="sm" className={btn} onClick={() => setTaskStatus(task.id, 'todo')}>
          <RotateCcw className="h-3 w-3" />Reopen
        </Button>
      )}
      {state === 'todo' && (
        <Button size="sm" className={btn} onClick={() => startTask(task.id)}><Play className="h-3 w-3" />Start</Button>
      )}
      {state === 'running' && (
        <Button variant="outline" size="sm" className={btn} onClick={() => pauseTask(task.id)}><Pause className="h-3 w-3" />Pause</Button>
      )}
      {state === 'paused' && (
        <Button size="sm" className={btn} onClick={() => startTask(task.id)}><Play className="h-3 w-3" />Resume</Button>
      )}
      {(state === 'running' || state === 'paused') && (
        <Button variant="outline" size="sm" className={btn} onClick={() => setConfirm(true)}><Square className="h-3 w-3" />Finish</Button>
      )}

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finish “{task.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The timer stops and your tracked time ({fmtClock(elapsedMs(task))}) is saved. Mark the task as completed too?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => finishTask(task.id, false)}>Stop timer only</AlertDialogCancel>
            <AlertDialogAction onClick={() => finishTask(task.id, true)}><Check className="mr-1.5 h-4 w-4" />Mark completed</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
