import { pino, type LoggerOptions } from 'pino';

/**
 * Structured logger factory. Every log line carries a namespace and whatever
 * context the caller binds (tenant_id, request_id, etc).
 */

const isProd = process.env['NODE_ENV'] === 'production';
const level = process.env['LOG_LEVEL'] ?? (isProd ? 'info' : 'debug');

const baseOptions: LoggerOptions = {
  level,
  base: {
    service: process.env['APP_NAME'] ?? 'hub',
    env: process.env['APP_ENV'] ?? process.env['NODE_ENV'] ?? 'local',
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-api-key"]',
      '*.password',
      '*.token',
      '*.accessToken',
      '*.refreshToken',
      '*.secret',
      '*.apiKey',
    ],
    censor: '[REDACTED]',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
};

const transport = isProd
  ? undefined
  : {
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'HH:MM:ss.l', ignore: 'pid,hostname' },
    };

const rootLogger = pino({
  ...baseOptions,
  ...(transport ? { transport } : {}),
});

export type Logger = ReturnType<typeof pino>;

/** Create a namespaced child logger. */
export function createLogger(namespace: string, bindings: Record<string, unknown> = {}): Logger {
  return rootLogger.child({ ns: namespace, ...bindings });
}

export { rootLogger };
