import { describe, expect, it } from 'vitest';
import { getBreadcrumbFromPathname, getNavigationForRole } from './navigation.ts';

describe('App shell navigation', () => {
  it('returns only viewer-safe links for viewer role', () => {
    const items = getNavigationForRole('viewer');

    expect(items.map((item) => item.id)).toEqual(['dashboard', 'leads', 'tags']);
  });

  it('returns all links for owner role', () => {
    const items = getNavigationForRole('owner');

    expect(items.map((item) => item.id)).toEqual([
      'dashboard',
      'leads',
      'tags',
      'segments',
      'campaigns',
      'landing-pages',
      'integrations',
      'settings',
    ]);
  });

  it('derives breadcrumb from nested app routes', () => {
    const breadcrumbs = getBreadcrumbFromPathname('/app/landing-pages');

    expect(breadcrumbs).toEqual([
      {
        label: 'Dashboard',
        href: '/app',
      },
      {
        label: 'Landing Pages',
        href: '/app/landing-pages',
      },
    ]);
  });
});
