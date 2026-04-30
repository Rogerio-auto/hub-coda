import { describe, expect, it } from 'vitest';
import { AuthorizationError, hasRequiredRole, requireRoleForMembership } from './authorization.ts';
import type { TenantMembershipSummary } from './membership.ts';

const baseMembership: TenantMembershipSummary = {
  userId: 'b5dfba9d-f30a-487f-af69-2635f1460212',
  tenantId: 'f18df6d2-8367-4d74-82e4-69166da81b87',
  tenantSlug: 'acme',
  tenantName: 'Acme',
  role: 'viewer',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('tenant authorization', () => {
  it('checks role hierarchy correctly', () => {
    expect(hasRequiredRole('owner', 'admin')).toBe(true);
    expect(hasRequiredRole('admin', 'admin')).toBe(true);
    expect(hasRequiredRole('viewer', 'operator')).toBe(false);
  });

  it('allows operation when membership role is enough', () => {
    const membership: TenantMembershipSummary = {
      ...baseMembership,
      role: 'admin',
    };

    const result = requireRoleForMembership(membership, 'operator', {
      action: 'integration.update',
      requestId: 'req-1',
    });

    expect(result).toEqual(membership);
  });

  it('throws a consistent authorization error when role is insufficient', () => {
    const membership: TenantMembershipSummary = {
      ...baseMembership,
      role: 'viewer',
    };

    expect(() =>
      requireRoleForMembership(membership, 'admin', {
        action: 'integration.update',
        requestId: 'req-2',
      }),
    ).toThrowError(AuthorizationError);

    try {
      requireRoleForMembership(membership, 'admin', {
        action: 'integration.update',
      });
      throw new Error('Expected AuthorizationError');
    } catch (error) {
      if (!(error instanceof AuthorizationError)) {
        throw error;
      }

      expect(error.code).toBe('authz_forbidden');
      expect(error.statusCode).toBe(403);
      expect(error.currentRole).toBe('viewer');
      expect(error.minimumRole).toBe('admin');
    }
  });
});
