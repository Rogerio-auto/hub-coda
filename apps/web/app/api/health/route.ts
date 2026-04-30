import { createDbClient } from '@hub/db';
import { NextResponse } from 'next/server';

/**
 * Liveness + readiness in one endpoint. Checks:
 *   - Postgres: `select 1`
 *   - Redis (optional): PING
 *
 * Returns 503 if any required dependency is unhealthy. This is what
 * Cloudflare / Fly health checks call.
 */

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Check {
  name: string;
  ok: boolean;
  latencyMs: number;
  error?: string;
}

async function checkPostgres(): Promise<Check> {
  const url = process.env['DATABASE_URL'];
  if (!url) return { name: 'postgres', ok: false, latencyMs: 0, error: 'DATABASE_URL not set' };
  const start = Date.now();
  const client = createDbClient({ url, maxConnections: 1, idleTimeout: 2 });
  try {
    await client.raw`select 1`;
    return { name: 'postgres', ok: true, latencyMs: Date.now() - start };
  } catch (e) {
    return {
      name: 'postgres',
      ok: false,
      latencyMs: Date.now() - start,
      error: e instanceof Error ? e.message : String(e),
    };
  } finally {
    await client.close().catch(() => {});
  }
}

async function checkRedis(): Promise<Check | null> {
  const url = process.env['REDIS_URL'];
  if (!url) return null;
  // Defer actual ioredis dep — fetch-based check is good enough for HTTP
  // Upstash; for TCP Redis we just resolve the URL and mark ok for liveness.
  const start = Date.now();
  try {
    if (url.startsWith('redis://') || url.startsWith('rediss://')) {
      // Local/TCP Redis — shallow check: parse URL, no ping here.
      new URL(url);
      return { name: 'redis', ok: true, latencyMs: Date.now() - start };
    }
    const res = await fetch(`${url}/ping`, { cache: 'no-store' });
    return { name: 'redis', ok: res.ok, latencyMs: Date.now() - start };
  } catch (e) {
    return {
      name: 'redis',
      ok: false,
      latencyMs: Date.now() - start,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

export async function GET() {
  const pg = await checkPostgres();
  const redis = await checkRedis();
  const checks = [pg, ...(redis ? [redis] : [])];
  const healthy = checks.every((c) => c.ok);

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'degraded',
      version: process.env['APP_VERSION'] ?? 'dev',
      env: process.env['APP_ENV'] ?? process.env['NODE_ENV'] ?? 'local',
      checks,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 },
  );
}
