import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@project/components/ui/alert-dialog';
import { Button } from '@project/components/ui/button';
import { useStore, type Task } from '../../lib/store';

type Props = { task: Task; open: boolean; onOpenChange: (o: boolean) => void };

export default function DeleteTaskDialog({ task, open, onOpenChange }: Props) {
  const { deleteTask } = useStore();
  const recurring = !!task.recurrenceId;
  const del = (scope: 'single' | 'future') => {
    deleteTask(task.id, scope);
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{task.title}”?</AlertDialogTitle>
          <AlertDialogDescription>
            {recurring
              ? 'This is a repeating task. Completed and past days are always kept.'
              : 'This removes the task and its tracked time.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          {recurring && (
            <Button variant="outline" onClick={() => del('future')}>This & future days</Button>
          )}
          <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => del('single')}>
            {recurring ? 'Only this day' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
