import { describe, expect, it } from 'vitest';
import { buildLoginRedirectPath, normalizeNextPath } from './navigation.ts';

describe('supabase auth navigation helpers', () => {
  it('normalizes empty or unsafe paths to /app', () => {
    expect(normalizeNextPath(null)).toBe('/app');
    expect(normalizeNextPath(undefined)).toBe('/app');
    expect(normalizeNextPath('https://evil.com')).toBe('/app');
    expect(normalizeNextPath('//evil.com')).toBe('/app');
  });

  it('preserves local absolute paths', () => {
    expect(normalizeNextPath('/app')).toBe('/app');
    expect(normalizeNextPath('/app/leads?tab=vip')).toBe('/app/leads?tab=vip');
  });

  it('builds login redirect preserving current local path', () => {
    expect(buildLoginRedirectPath('/app/leads', '?page=2')).toBe('/login?next=%2Fapp%2Fleads%3Fpage%3D2');
  });
});
