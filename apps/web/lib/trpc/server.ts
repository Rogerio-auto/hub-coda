import type { Role } from '@hub/shared';
import { DomainError, toDomainError } from '@hub/shared';
import { initTRPC } from '@trpc/server';
import superjson from 'superjson';
import { requireProcedureRole } from './authorization.ts';
import type { TrpcContext } from './context.ts';
import { toTrpcError } from './domain-error.ts';

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    if (!(error.cause instanceof DomainError)) {
      return shape;
    }

    const domainError = toDomainError(error.cause);

    return {
      ...shape,
      message: domainError.code,
      data: {
        ...shape.data,
        domainCode: domainError.code,
        domainStatusCode: domainError.statusCode,
      },
    };
  },
});

export const createTrpcRouter = t.router;
export const publicProcedure = t.procedure;

const requireAuthenticatedUser = t.middleware(({ ctx, next }) => {
  if (!ctx.userId) {
    throw toTrpcError(new DomainError({ code: 'auth_required' }));
  }

  return next({
    ctx: {
      ...ctx,
      userId: ctx.userId,
    },
  });
});

const requireTenantMembership = t.middleware(({ ctx, next }) => {
  if (!ctx.tenantMembership || !ctx.tenantId) {
    throw toTrpcError(new DomainError({ code: 'auth_membership_required' }));
  }

  return next({
    ctx: {
      ...ctx,
      tenantId: ctx.tenantId,
      tenantMembership: ctx.tenantMembership,
    },
  });
});

export const protectedProcedure = publicProcedure.use(requireAuthenticatedUser);
export const tenantProcedure = protectedProcedure.use(requireTenantMembership);

export function roleProtectedProcedure(minimumRole: Role, action: string) {
  return tenantProcedure.use(({ ctx, next }) => {
    try {
      requireProcedureRole(
        {
          requestId: ctx.requestId,
          tenantMembership: ctx.tenantMembership,
        },
        minimumRole,
        action,
      );
    } catch (error) {
      throw toTrpcError(error);
    }

    return next();
  });
}
