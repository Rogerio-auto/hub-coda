import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn.ts';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, type = 'text', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(
        'flex h-9 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface-1)]',
        'px-3 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)]',
        'border-[var(--color-border)] transition-colors duration-[var(--duration-fast)]',
        'focus-visible:outline-none focus-visible:border-[var(--color-accent)]',
        'focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/40',
        'disabled:cursor-not-allowed disabled:opacity-50',
        invalid &&
          'border-[var(--color-danger)] focus-visible:border-[var(--color-danger)] focus-visible:ring-[var(--color-danger)]/40',
        className,
      )}
      {...props}
    />
  );
});

Input.displayName = 'Input';
