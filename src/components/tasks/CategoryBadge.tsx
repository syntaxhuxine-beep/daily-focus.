import type { TaskCategory } from '../../lib/store';
import { cn } from '@project/components/lib/utils';

export const catColor = (c?: TaskCategory, alpha?: number) =>
  c ? `hsl(var(--${c.color})${alpha !== undefined ? ` / ${alpha}` : ''})` : undefined;

export default function CategoryBadge({ category, className }: { category?: TaskCategory; className?: string }) {
  if (!category) return null;
  return (
    <span
      className={cn('inline-flex max-w-full items-center gap-1.5 truncate rounded-full px-2 py-0.5 text-[11px] font-semibold', className)}
      style={{ backgroundColor: catColor(category, 0.12), color: catColor(category) }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: catColor(category) }} />
      <span className="truncate">{category.name}</span>
    </span>
  );
}
