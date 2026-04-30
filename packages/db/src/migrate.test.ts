import { describe, expect, it, vi } from 'vitest';

const { migrateMock } = vi.hoisted(() => ({
  migrateMock: vi.fn(),
}));

vi.mock('drizzle-orm/postgres-js/migrator', () => ({
  migrate: migrateMock,
}));

import { resolveMigrationDatabaseUrl, resolvePolicyFiles, runMigrations } from './migrate.ts';

describe('migrate helpers', () => {
  it('prefers DATABASE_URL_DIRECT when available', () => {
    expect(
      resolveMigrationDatabaseUrl({
        DATABASE_URL: 'postgresql://pooled.example/hub',
        DATABASE_URL_DIRECT: 'postgresql://direct.example/hub',
      }),
    ).toBe('postgresql://direct.example/hub');
  });

  it('throws when no database url exists', () => {
    expect(() => resolveMigrationDatabaseUrl({})).toThrowError('DATABASE_URL is required');
  });

  it('sorts and filters policy files', () => {
    expect(resolvePolicyFiles(['003.sql', 'notes.md', '001.sql'])).toEqual([
      '001.sql',
      '003.sql',
    ]);
  });

  it('runs drizzle migrations before applying sorted policy files', async () => {
    const unsafe = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    const logger = { info: vi.fn() };
    const client = {
      db: { label: 'db' },
      raw: { unsafe },
      close,
    };

    migrateMock.mockResolvedValue(undefined);

    await runMigrations({
      env: { DATABASE_URL: 'postgresql://db.example/hub' },
      createClient: () => client,
      readDir: () => ['002_tenant_isolation.sql', 'README.md', '001_enable_rls.sql'],
      readFile: (filePath) => `-- ${filePath}`,
      logger,
      here: 'c:/repo/packages/db/src/',
    });

    expect(migrateMock).toHaveBeenCalledTimes(1);
    expect(unsafe.mock.calls[0]?.[0]).toContain('001_enable_rls.sql');
    expect(unsafe.mock.calls[1]?.[0]).toContain('002_tenant_isolation.sql');
    expect(close).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith('[migrate] done.');
  });
});