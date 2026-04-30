import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';
import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn.ts';

const button = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium ' +
    'transition-[background,color,border,box-shadow,transform] duration-[var(--duration-fast)] ' +
    'ease-[var(--ease-smooth)] focus-visible:outline-none focus-visible:ring-2 ' +
    'focus-visible:ring-[var(--color-accent)]/60 disabled:pointer-events-none ' +
    'disabled:opacity-50 active:scale-[0.98] select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--color-accent)] text-[var(--color-accent-fg)] ' +
          'hover:bg-[color-mix(in_oklch,var(--color-accent)_90%,white)] ' +
          'shadow-[0_1px_0_0_color-mix(in_oklch,white_20%,transparent)_inset,0_8px_24px_-8px_var(--color-accent)]',
        secondary:
          'bg-[var(--color-surface-2)] text-[var(--color-fg)] border border-[var(--color-border)] ' +
          'hover:bg-[var(--color-surface-3)] hover:border-[var(--color-border-strong)]',
        ghost: 'text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-fg)]',
        danger:
          'bg-[var(--color-danger)] text-white ' +
          'hover:bg-[color-mix(in_oklch,var(--color-danger)_90%,white)]',
        link: 'text-[var(--color-accent)] underline-offset-4 hover:underline px-0',
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-[var(--radius-sm)]',
        md: 'h-9 px-4 text-sm rounded-[var(--radius-md)]',
        lg: 'h-10 px-5 text-sm rounded-[var(--radius-md)]',
        icon: 'h-9 w-9 rounded-[var(--radius-md)]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, asChild = false, ...props },
  ref,
) {
  const Comp = asChild ? Slot : 'button';
  return <Comp ref={ref} className={cn(button({ variant, size }), className)} {...props} />;
});

Button.displayName = 'Button';

export { button as buttonVariants };
