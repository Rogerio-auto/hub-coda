import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { createLogger } from '@hub/shared/logger';
import { AppModule } from './app.module.ts';
import { getEnv } from './lib/env.ts';

/**
 * Standalone NestJS bootstrap — no HTTP server. This process only runs
 * BullMQ processors and scheduled jobs.
 *
 * Graceful shutdown: on SIGTERM/SIGINT, we tell Nest to close gracefully,
 * which drains active jobs and disconnects Redis cleanly.
 */
async function bootstrap() {
  const env = getEnv();
  const log = createLogger('workers', { env: env.APP_ENV });

  log.info({ msg: 'starting workers', concurrency: env.WORKER_CONCURRENCY });

  const app = await NestFactory.createApplicationContext(AppModule, {
    bufferLogs: true,
    abortOnError: false,
  });

  app.enableShutdownHooks();

  const shutdown = async (signal: string) => {
    log.warn({ msg: 'shutdown signal received', signal });
    try {
      await app.close();
      log.info({ msg: 'shutdown complete' });
      process.exit(0);
    } catch (e) {
      log.error({ msg: 'shutdown error', err: e });
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('unhandledRejection', (err) => {
    log.error({ msg: 'unhandled rejection', err });
  });
  process.on('uncaughtException', (err) => {
    log.fatal({ msg: 'uncaught exception', err });
    process.exit(1);
  });

  log.info({ msg: 'workers ready' });
}

bootstrap().catch((err) => {
  console.error('[workers] bootstrap failed:', err);
  process.exit(1);
});
