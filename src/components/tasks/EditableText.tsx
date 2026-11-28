import { useEffect, useState } from 'react';
import { Input } from '@project/components/ui/input';
import { Textarea } from '@project/components/ui/textarea';
import { cn } from '@project/components/lib/utils';

type Props = {
  value: string;
  onSave: (v: string) => void;
  placeholder: string;
  multiline?: boolean;
  required?: boolean;
  autoEdit?: boolean;
  className?: string;
  inputClassName?: string;
};

/** Click to edit. Saves on Enter (Ctrl/⌘+Enter for multi-line) or when leaving the field; Esc cancels. */
export default function EditableText({ value, onSave, placeholder, multiline, required, autoEdit, className, inputClassName }: Props) {
  const [editing, setEditing] = useState(!!autoEdit);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const commit = () => {
    const v = draft.trim();
    setEditing(false);
    if (required && !v) return setDraft(value);
    if (v !== value) onSave(v);
  };
  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  if (editing) {
    const shared = {
      autoFocus: true,
      value: draft,
      placeholder,
      onBlur: commit,
      onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => e.currentTarget.select(),
    };
    return multiline ? (
      <Textarea
        {...shared}
        rows={3}
        maxLength={2000}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancel();
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
        }}
        className={cn('min-h-[72px] text-sm', inputClassName)}
      />
    ) : (
      <Input
        {...shared}
        maxLength={200}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancel();
          if (e.key === 'Enter') commit();
        }}
        className={cn('h-9', inputClassName)}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={cn(
        '-mx-1.5 block w-[calc(100%+0.75rem)] cursor-text rounded-md px-1.5 py-0.5 text-left transition-colors hover:bg-muted/70',
        multiline && 'whitespace-pre-wrap',
        !value && 'italic text-muted-foreground/70',
        className
      )}
    >
      {value || placeholder}
    </button>
  );
}
