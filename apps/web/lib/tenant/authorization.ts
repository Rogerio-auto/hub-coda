import {
  DomainError,
  type DomainErrorCode,
  ROLE_HIERARCHY,
  type Role,
  createLogger,
} from '@hub/shared';
import { type TenantMembershipSummary, resolveActiveTenantForUser } from './membership.ts';

const authzLogger = createLogger('web.authz');

export type AuthorizationErrorCode = Extract<
  DomainErrorCode,
  'auth_membership_required' | 'authz_forbidden'
>;

export interface RequireRoleForUserInput {
  userId: string;
  signedTenantCookieValue: string | null | undefined;
  minimumRole: Role;
  action: string;
  requestId?: string;
}

export class AuthorizationError extends DomainError<AuthorizationErrorCode> {
  override readonly code: AuthorizationErrorCode;
  readonly tenantId: string | null;
  readonly userId: string;
  readonly minimumRole: Role | null;
  readonly currentRole: Role | null;

  constructor(input: {
    code: AuthorizationErrorCode;
    message: string;
    userId: string;
    tenantId: string | null;
    minimumRole: Role | null;
    currentRole: Role | null;
  }) {
    super({
      code: input.code,
      message: input.message,
      statusCode: 403,
      details: {
        tenant_id: input.tenantId,
        user_id: input.userId,
        minimum_role: input.minimumRole,
        current_role: input.currentRole,
      },
    });

    this.name = 'AuthorizationError';
    this.code = input.code;
    this.userId = input.userId;
    this.tenantId = input.tenantId;
    this.minimumRole = input.minimumRole;
    this.currentRole = input.currentRole;
  }
}

export function hasRequiredRole(currentRole: Role, minimumRole: Role): boolean {
  return ROLE_HIERARCHY[currentRole] >= ROLE_HIERARCHY[minimumRole];
}

export function requireRoleForMembership(
  membership: TenantMembershipSummary,
  minimumRole: Role,
  options: {
    action: string;
    requestId?: string;
  },
): TenantMembershipSummary {
  if (hasRequiredRole(membership.role, minimumRole)) {
    return membership;
  }

  authzLogger.warn(
    {
      action: options.action,
      current_role: membership.role,
      minimum_role: minimumRole,
      request_id: options.requestId,
      tenant_id: membership.tenantId,
      user_id: membership.userId,
    },
    'Authorization denied: role is below required minimum',
  );

  throw new AuthorizationError({
    code: 'authz_forbidden',
    message: 'Current role is not allowed to perform this action',
    userId: membership.userId,
    tenantId: membership.tenantId,
    minimumRole,
    currentRole: membership.role,
  });
}

export async function requireRoleForUser(
  input: RequireRoleForUserInput,
): Promise<TenantMembershipSummary> {
  const activeTenantResolution = await resolveActiveTenantForUser(
    input.userId,
    input.signedTenantCookieValue,
  );

  if (!activeTenantResolution) {
    authzLogger.warn(
      {
        action: input.action,
        minimum_role: input.minimumRole,
        request_id: input.requestId,
        tenant_id: null,
        user_id: input.userId,
      },
      'Authorization denied: user has no active membership',
    );

    throw new AuthorizationError({
      code: 'auth_membership_required',
      message: 'Authenticated user does not have any tenant membership',
      userId: input.userId,
      tenantId: null,
      minimumRole: input.minimumRole,
      currentRole: null,
    });
  }

  return requireRoleForMembership(activeTenantResolution.activeMembership, input.minimumRole, {
    action: input.action,
    ...(input.requestId ? { requestId: input.requestId } : {}),
  });
}
