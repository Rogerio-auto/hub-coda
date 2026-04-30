import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

/**
 * Rate limiters for different route tiers.
 *
 * Uses Upstash Redis + sliding window algorithm.
 * Falls back to passthrough when env vars are missing (local dev).
 */

function createRedisOrNull(): Redis | null {
  const url = process.env['UPSTASH_REDIS_REST_URL'];
  const token = process.env['UPSTASH_REDIS_REST_TOKEN'];
  if (!url || !token) return null;
  return new Redis({ url, token });
}

const redis = createRedisOrNull();

/** Public routes: 100 requests per 60s window per IP. */
export const publicLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(100, '60 s'),
      prefix: 'rl:public',
      analytics: true,
    })
  : null;

/** Webhook routes: 200 requests per 60s window per IP. */
export const webhookLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(200, '60 s'),
      prefix: 'rl:webhook',
      analytics: true,
    })
  : null;

/** Authenticated app routes: 1000 requests per 60s window per tenant. */
export const authenticatedLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(1000, '60 s'),
      prefix: 'rl:auth',
      analytics: true,
    })
  : null;
