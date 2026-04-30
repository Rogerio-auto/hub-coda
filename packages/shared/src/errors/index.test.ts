import { describe, expect, it } from 'vitest';
import { DomainError, isDomainError, serializeDomainError, toDomainError } from './index.ts';

describe('DomainError', () => {
  it('creates a typed error with default status and message', () => {
    const error = new DomainError({ code: 'auth_required' });

    expect(error.code).toBe('auth_required');
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe('Authentication is required to access this resource');
  });

  it('serializes without undefined properties', () => {
    const error = new DomainError({
      code: 'validation_error',
      details: { field: 'email' },
    });

    expect(serializeDomainError(error)).toEqual({
      code: 'validation_error',
      message: 'Input data did not pass validation',
      statusCode: 400,
      details: { field: 'email' },
    });
  });

  it('keeps an existing DomainError instance untouched', () => {
    const sourceError = new DomainError({
      code: 'authz_forbidden',
      message: 'blocked',
    });

    const mappedError = toDomainError(sourceError);

    expect(mappedError).toBe(sourceError);
    expect(isDomainError(mappedError)).toBe(true);
  });

  it('maps unknown failures to internal_error', () => {
    const mappedError = toDomainError(new Error('boom'));

    expect(mappedError.code).toBe('internal_error');
    expect(mappedError.statusCode).toBe(500);
    expect(mappedError.message).toBe('boom');
  });
});
