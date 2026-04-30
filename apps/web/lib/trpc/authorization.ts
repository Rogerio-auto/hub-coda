import type { Role } from '@hub/shared';
import { type TenantMembershipSummary, requireRoleForMembership } from '../tenant/index.ts';

export interface ProcedureAuthorizationContext {
  requestId?: string;
  tenantMembership: TenantMembershipSummary;
}

export function requireProcedureRole<Context extends ProcedureAuthorizationContext>(
  context: Context,
  minimumRole: Role,
  action: string,
): Context {
  requireRoleForMembership(context.tenantMembership, minimumRole, {
    action,
    ...(context.requestId ? { requestId: context.requestId } : {}),
  });

  return context;
}
