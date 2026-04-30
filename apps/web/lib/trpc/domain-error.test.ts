import { DomainError } from '@hub/shared';
import { TRPCError } from '@trpc/server';
import { describe, expect, it } from 'vitest';
import { toTrpcError } from './domain-error.ts';

describe('toTrpcError', () => {
  it('maps domain code to stable tRPC error metadata', () => {
    const error = toTrpcError(new DomainError({ code: 'auth_required' }));

    expect(error).toBeInstanceOf(TRPCError);
    expect(error.code).toBe('UNAUTHORIZED');
    expect(error.message).toBe('auth_required');
    expect(error.cause).toBeInstanceOf(DomainError);
  });

  it('passes through TRPCError unchanged', () => {
    const sourceError = new TRPCError({
      code: 'BAD_REQUEST',
      message: 'custom_bad_request',
    });

    const mappedError = toTrpcError(sourceError);

    expect(mappedError).toBe(sourceError);
  });
});
