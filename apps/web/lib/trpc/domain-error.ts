import { type DomainErrorCode, toDomainError } from '@hub/shared';
import { TRPCError } from '@trpc/server';
import type { TRPC_ERROR_CODE_KEY } from '@trpc/server/rpc';

const trpcCodeByDomainCode = {
  auth_required: 'UNAUTHORIZED',
  auth_membership_required: 'FORBIDDEN',
  authz_forbidden: 'FORBIDDEN',
  validation_error: 'BAD_REQUEST',
  not_found: 'NOT_FOUND',
  rate_limited: 'TOO_MANY_REQUESTS',
  internal_error: 'INTERNAL_SERVER_ERROR',
} as const satisfies Record<DomainErrorCode, TRPC_ERROR_CODE_KEY>;

export function toTrpcError(error: unknown): TRPCError {
  if (error instanceof TRPCError) {
    return error;
  }

  const domainError = toDomainError(error);

  return new TRPCError({
    code: trpcCodeByDomainCode[domainError.code],
    message: domainError.code,
    cause: domainError,
  });
}
