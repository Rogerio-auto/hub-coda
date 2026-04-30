'use client';

import { cn } from '@hub/ui/lib/cn.ts';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavigationItem {
  id: string;
  label: string;
  href: string;
}

export function AppNavigation({
  items,
  className,
}: {
  items: NavigationItem[];
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <nav className={className} aria-label="Navegação principal">
      <ul className="space-y-1">
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center rounded-[var(--radius-md)] px-3 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-[var(--color-surface-3)] text-[var(--color-fg)]'
                    : 'text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-fg)]',
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
