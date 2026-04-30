import { createTrpcContext } from '@/lib/trpc/context.ts';
import { appRouter } from '@/lib/trpc/router.ts';
import { createLogger, isDomainError } from '@hub/shared';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';

const trpcLogger = createLogger('web.trpc.route');

const handler = (request: Request) =>
  fetchRequestHandler({
    endpoint: '/api/trpc',
    req: request,
    router: appRouter,
    createContext: createTrpcContext,
    onError({ path, error }) {
      const domainErrorCode = isDomainError(error.cause) ? error.cause.code : null;

      trpcLogger.error(
        {
          message: error.message,
          path,
          ...(domainErrorCode ? { domain_error_code: domainErrorCode } : {}),
        },
        'tRPC route handler error',
      );
    },
  });

export { handler as GET, handler as POST };
