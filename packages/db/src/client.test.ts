import { beforeEach, describe, expect, it, vi } from 'vitest';

const { postgresMock, drizzleMock } = vi.hoisted(() => ({
  postgresMock: vi.fn(),
  drizzleMock: vi.fn(),
}));

vi.mock('postgres', () => ({
  default: postgresMock,
}));

vi.mock('drizzle-orm/postgres-js', () => ({
  drizzle: drizzleMock,
}));

import * as schema from './schema/index.ts';
import { createDbClient, createDbClientDirect } from './client.ts';

describe('db client factories', () => {
  beforeEach(() => {
    postgresMock.mockReset();
    drizzleMock.mockReset();
  });

  it('creates pooled clients with safe request-path defaults', async () => {
    const rawClient = {
      end: vi.fn().mockResolvedValue(undefined),
    };
    const dbInstance = { label: 'pooled-db' };

    postgresMock.mockReturnValue(rawClient);
    drizzleMock.mockReturnValue(dbInstance);

    const client = createDbClient({ url: 'postgresql://db.example.com/hub' });

    expect(postgresMock).toHaveBeenCalledWith(
      'postgresql://db.example.com/hub',
      expect.objectContaining({
        max: 10,
        idle_timeout: 20,
        prepare: false,
        ssl: 'require',
      }),
    );
    expect(drizzleMock).toHaveBeenCalledWith(rawClient, {
      schema,
      casing: 'snake_case',
    });
    expect(client.db).toBe(dbInstance);

    await client.close();

    expect(rawClient.end).toHaveBeenCalledWith({ timeout: 5 });
  });

  it('creates direct clients with single-connection migration defaults', () => {
    const rawClient = {
      end: vi.fn().mockResolvedValue(undefined),
    };

    postgresMock.mockReturnValue(rawClient);
    drizzleMock.mockReturnValue({ label: 'direct-db' });

    createDbClientDirect('postgresql://localhost:5432/hub');

    expect(postgresMock).toHaveBeenCalledWith(
      'postgresql://localhost:5432/hub',
      expect.objectContaining({
        max: 1,
        prepare: true,
        ssl: false,
      }),
    );
  });
});