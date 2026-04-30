import { ROLE_HIERARCHY, type Role } from '@hub/shared';

export interface AppNavigationItem {
  id: string;
  label: string;
  href: string;
  minimumRole: Role;
}

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export const APP_NAVIGATION_ITEMS: AppNavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/app',
    minimumRole: 'viewer',
  },
  {
    id: 'leads',
    label: 'Leads',
    href: '/app/leads',
    minimumRole: 'viewer',
  },
  {
    id: 'tags',
    label: 'Tags',
    href: '/app/tags',
    minimumRole: 'viewer',
  },
  {
    id: 'segments',
    label: 'Segmentos',
    href: '/app/segments',
    minimumRole: 'operator',
  },
  {
    id: 'campaigns',
    label: 'Campanhas',
    href: '/app/campaigns',
    minimumRole: 'operator',
  },
  {
    id: 'landing-pages',
    label: 'Landing Pages',
    href: '/app/landing-pages',
    minimumRole: 'operator',
  },
  {
    id: 'integrations',
    label: 'Integrações',
    href: '/app/integrations',
    minimumRole: 'admin',
  },
  {
    id: 'settings',
    label: 'Configurações',
    href: '/app/admin',
    minimumRole: 'admin',
  },
];

const breadcrumbLabelBySegment: Record<string, string> = {
  app: 'Dashboard',
  admin: 'Configurações',
  trpc: 'API tRPC',
  leads: 'Leads',
  tags: 'Tags',
  segments: 'Segmentos',
  campaigns: 'Campanhas',
  'landing-pages': 'Landing Pages',
  integrations: 'Integrações',
};

function startCase(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getNavigationForRole(role: Role): AppNavigationItem[] {
  return APP_NAVIGATION_ITEMS.filter(
    (item) => ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[item.minimumRole],
  );
}

export function getBreadcrumbFromPathname(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) {
    return [
      {
        label: 'Dashboard',
        href: '/app',
      },
    ];
  }

  const breadcrumbs: BreadcrumbItem[] = [];
  const rootSegment = segments[0] ?? 'app';
  const rootLabel = breadcrumbLabelBySegment[rootSegment] ?? startCase(rootSegment);

  breadcrumbs.push({
    label: rootLabel,
    href: '/app',
  });

  if (segments.length === 1) {
    return breadcrumbs;
  }

  let accumulatedPath = '/app';

  for (const segment of segments.slice(1)) {
    accumulatedPath += `/${segment}`;

    breadcrumbs.push({
      label: breadcrumbLabelBySegment[segment] ?? startCase(segment),
      href: accumulatedPath,
    });
  }

  return breadcrumbs;
}
