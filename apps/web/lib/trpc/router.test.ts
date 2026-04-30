import { createLogger } from '@hub/shared';
import { describe, expect, it } from 'vitest';
import { appRouter } from './router.ts';
import { TRPC_DOMAIN_ROUTERS } from './routers/conventions.ts';

describe('tRPC app router bootstrap', () => {
  const baseContext = {
    requestId: 'req-trpc-test-1',
    logger: createLogger('test.web.trpc'),
    supabase: null,
    userId: null,
    tenantId: null,
    tenantMembership: null,
  };

  it('executes public system.ping procedure', async () => {
    const caller = appRouter.createCaller(baseContext);

    const result = await caller.system.ping({ echo: 'hello-world' });

    expect(result.ok).toBe(true);
    expect(result.echo).toBe('hello-world');
    expect(result.requestId).toBe(baseContext.requestId);
  });

  it('blocks protected me.session without session', async () => {
    const caller = appRouter.createCaller(baseContext);

    await expect(caller.me.session()).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      message: 'auth_required',
    });
  });

  it('contains all required domain routers', () => {
    const domainRouterKeys = Object.keys(appRouter._def.record).filter((key) => key !== 'system');

    expect(domainRouterKeys.sort()).toEqual([...TRPC_DOMAIN_ROUTERS].sort());
  });
});
