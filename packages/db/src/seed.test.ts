import { describe, expect, it } from 'vitest';
import {
  DEV_LEAD_SOURCES,
  DEV_MEMBERSHIP_ROLES,
  DEV_TAG_SEEDS,
  assertSeedAllowed,
  resolveSeedDatabaseUrl,
} from './seed.ts';

describe('seed helpers', () => {
  it('blocks production execution', () => {
    expect(() => assertSeedAllowed({ NODE_ENV: 'production' })).toThrowError(
      'seed must never run in production',
    );
  });

  it('accepts non-production environments', () => {
    expect(() => assertSeedAllowed({ NODE_ENV: 'development' })).not.toThrow();
  });

  it('prefers DATABASE_URL_DIRECT for seeding', () => {
    expect(
      resolveSeedDatabaseUrl({
        DATABASE_URL: 'postgresql://pooled.example/hub',
        DATABASE_URL_DIRECT: 'postgresql://direct.example/hub',
      }),
    ).toBe('postgresql://direct.example/hub');
  });

  it('defines the four canonical membership roles', () => {
    expect(DEV_MEMBERSHIP_ROLES).toEqual(['owner', 'admin', 'operator', 'viewer']);
  });

  it('defines deterministic tag seeds with token-safe colors', () => {
    expect(DEV_TAG_SEEDS).toHaveLength(4);
    expect(DEV_TAG_SEEDS.every((tag) => tag.color.startsWith('oklch('))).toBe(true);
  });

  it('rotates lead sources across all supported channels', () => {
    expect(DEV_LEAD_SOURCES).toEqual(['lp', 'group', 'import', 'manual', 'calendly']);
  });
});