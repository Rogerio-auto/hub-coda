import { type VariantProps, cva } from 'class-variance-authority';
import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn.ts';

const badge = cva(
  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none',
  {
    variants: {
      variant: {
        neutral: 'bg-[var(--color-surface-2)] text-[var(--color-fg-muted)] border border-[var(--color-border)]',
        accent: 'bg-[color-mix(in_oklch,var(--color-accent)_20%,transparent)] text-[var(--color-accent)]',
        success: 'bg-[color-mix(in_oklch,var(--color-success)_20%,transparent)] text-[var(--color-success)]',
        warning: 'bg-[color-mix(in_oklch,var(--color-warning)_20%,transparent)] text-[var(--color-warning)]',
        danger: 'bg-[color-mix(in_oklch,var(--color-danger)_22%,transparent)] text-[var(--color-danger)]',
        info: 'bg-[color-mix(in_oklch,var(--color-info)_20%,transparent)] text-[var(--color-info)]',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badge> {}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, variant, ...props },
  ref,
) {
  return <span ref={ref} className={cn(badge({ variant }), className)} {...props} />;
});

Badge.displayName = 'Badge';
