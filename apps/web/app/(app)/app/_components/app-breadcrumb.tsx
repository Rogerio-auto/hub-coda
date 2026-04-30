'use client';

import { getBreadcrumbFromPathname } from '@/lib/app-shell/navigation.ts';
import { usePathname } from 'next/navigation';

export function AppBreadcrumb() {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbFromPathname(pathname);

  return (
    <nav aria-label="breadcrumb">
      <ol className="flex items-center gap-2 text-[11px] text-[var(--color-fg-subtle)] uppercase tracking-[0.08em]">
        {breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <li key={breadcrumb.href} className="flex items-center gap-2">
              {index > 0 ? <span className="text-[var(--color-fg-muted)]">/</span> : null}
              <span className={isLast ? 'text-[var(--color-fg)]' : undefined}>
                {breadcrumb.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
