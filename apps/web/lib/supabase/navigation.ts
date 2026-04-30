const DEFAULT_AUTHENTICATED_PATH = '/app';

export function normalizeNextPath(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_AUTHENTICATED_PATH;
  if (!raw.startsWith('/')) return DEFAULT_AUTHENTICATED_PATH;
  if (raw.startsWith('//')) return DEFAULT_AUTHENTICATED_PATH;

  return raw;
}

export function buildLoginRedirectPath(pathname: string, search: string): string {
  const next = normalizeNextPath(`${pathname}${search}`);
  const query = new URLSearchParams({ next });
  return `/login?${query.toString()}`;
}
