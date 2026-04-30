import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.ts';

/**
 * Postgres client factory.
 *
 * Two variants:
 *   - `createDbClient({ url, ... })`: pooled, for request-path code (Next RSC, workers).
 *   - `createDbClientDirect(...)`: single, non-pooled — for migrations.
 *
 * Why split: PgBouncer/transaction pooling in Supabase breaks prepared
 * statements and some DDL. We need a plain TCP session for migrations.
 */

export interface DbClientOptions {
  url: string;
  maxConnections?: number;
  idleTimeout?: number;
  ssl?: 'require' | 'prefer' | 'allow' | 'verify-full' | false;
  onNotice?: (notice: postgres.Notice) => void;
}

export function createDbClient(opts: DbClientOptions) {
  const client = postgres(opts.url, {
    max: opts.maxConnections ?? 10,
    idle_timeout: opts.idleTimeout ?? 20,
    prepare: false,
    ssl: opts.ssl ?? (opts.url.includes('localhost') ? false : 'require'),
    ...(opts.onNotice ? { onnotice: opts.onNotice } : {}),
  });
  return {
    db: drizzle(client, { schema, casing: 'snake_case' }),
    raw: client,
    async close() {
      await client.end({ timeout: 5 });
    },
  };
}

export function createDbClientDirect(url: string) {
  const client = postgres(url, {
    max: 1,
    prepare: true,
    ssl: url.includes('localhost') ? false : 'require',
  });
  return {
    db: drizzle(client, { schema, casing: 'snake_case' }),
    raw: client,
    async close() {
      await client.end({ timeout: 5 });
    },
  };
}

export type DbClient = ReturnType<typeof createDbClient>['db'];
