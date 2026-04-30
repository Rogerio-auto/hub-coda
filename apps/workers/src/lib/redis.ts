import { Redis, type RedisOptions } from 'ioredis';

/**
 * ioredis factory tuned for BullMQ. BullMQ requires `maxRetriesPerRequest: null`
 * and `enableReadyCheck: false` on the connection that's handed to it.
 */
export function createRedisConnection(url: string, extra: RedisOptions = {}) {
  const isTls = url.startsWith('rediss://');
  return new Redis(url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: false,
    reconnectOnError: () => true,
    retryStrategy: (attempts) => Math.min(attempts * 200, 3000),
    ...(isTls ? { tls: {} } : {}),
    ...extra,
  });
}
