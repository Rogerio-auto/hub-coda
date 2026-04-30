import 'server-only';
import { cache } from 'react';
import { createTrpcContext } from './context.ts';
import { appRouter } from './router.ts';

export const createTrpcCaller = cache(async () => {
  const context = await createTrpcContext();
  return appRouter.createCaller(context);
});
