import { createTrpcRouter, protectedProcedure } from '../server.ts';

export const meRouter = createTrpcRouter({
  session: protectedProcedure.query(({ ctx }) => {
    return {
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      role: ctx.tenantMembership?.role ?? null,
      requestId: ctx.requestId,
    };
  }),
});
