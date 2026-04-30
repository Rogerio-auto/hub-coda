import { describe, expect, it } from 'vitest';
import { AuthorizationError } from '../tenant/authorization.ts';
import { requireProcedureRole } from './authorization.ts';

describe('procedure authorization helper', () => {
  it('returns context when role is sufficient', () => {
    const context = {
      requestId: 'req-10',
      tenantMembership: {
        userId: 'f3554bf1-9b26-45dc-948f-2be26d7cb7eb',
        tenantId: '5089f416-e168-4238-af99-44fdbde311d0',
        tenantSlug: 'acme',
        tenantName: 'Acme',
        role: 'admin' as const,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      },
    };

    const result = requireProcedureRole(context, 'operator', 'leads.delete');
    expect(result).toBe(context);
  });

  it('throws consistent authz error when role is insufficient', () => {
    const context = {
      tenantMembership: {
        userId: 'f3554bf1-9b26-45dc-948f-2be26d7cb7eb',
        tenantId: '5089f416-e168-4238-af99-44fdbde311d0',
        tenantSlug: 'acme',
        tenantName: 'Acme',
        role: 'viewer' as const,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      },
    };

    expect(() => requireProcedureRole(context, 'admin', 'leads.delete')).toThrowError(
      AuthorizationError,
    );
  });
});
