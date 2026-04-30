import { cn } from '../../lib/cn.ts';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] bg-[var(--color-surface-2)]',
        'motion-safe:animate-pulse',
        'motion-reduce:opacity-60',
        className,
      )}
      {...props}
    />
  );
}
Skeleton.displayName = 'Skeleton';

export { Skeleton };
