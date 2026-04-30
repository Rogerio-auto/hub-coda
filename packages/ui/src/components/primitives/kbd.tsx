import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn.ts';

export interface KbdProps extends HTMLAttributes<HTMLElement> {}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { className, ...props },
  ref,
) {
  return (
    <kbd
      ref={ref}
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--radius-xs)] px-1',
        'border border-[var(--color-border)] bg-[var(--color-surface-2)]',
        'font-[var(--font-mono)] text-[10px] text-[var(--color-fg-muted)]',
        'select-none',
        className,
      )}
      {...props}
    />
  );
});

Kbd.displayName = 'Kbd';
