import { createDbClient } from '@hub/db';
import { ROLES, ROLE_HIERARCHY, type Role } from '@hub/shared';
import { readSignedTenantCookie } from './cookie.ts';

export interface TenantMembershipSummary {
  userId: string;
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  role: Role;
  createdAt: Date;
}

export interface ActiveTenantResolution {
  activeMembership: TenantMembershipSummary;
  memberships: TenantMembershipSummary[];
  shouldRefreshCookie: boolean;
}

function requireDatabaseUrl(): string {
  const { DATABASE_URL: url } = process.env;
  if (!url) {
    throw new Error('DATABASE_URL is required to resolve tenant memberships');
  }
  return url;
}

function compareMembershipPriority(a: TenantMembershipSummary, b: TenantMembershipSummary): number {
  const roleDiff = ROLE_HIERARCHY[b.role] - ROLE_HIERARCHY[a.role];
  if (roleDiff !== 0) {
    return roleDiff;
  }

  return a.createdAt.getTime() - b.createdAt.getTime();
}

function isRole(value: string): value is Role {
  return ROLES.includes(value as Role);
}

export async function listUserTenantMemberships(
  userId: string,
): Promise<TenantMembershipSummary[]> {
  const dbClient = createDbClient({
    url: requireDatabaseUrl(),
    maxConnections: 2,
    idleTimeout: 5,
  });

  try {
    const rows = await dbClient.raw<
      Array<{
        user_id: string;
        tenant_id: string;
        tenant_slug: string;
        tenant_name: string;
        role: string;
        created_at: Date;
      }>
    >`
      select
        m.user_id,
        m.tenant_id,
        t.slug as tenant_slug,
        t.name as tenant_name,
        m.role,
        m.created_at
      from memberships as m
      inner join tenants as t on t.id = m.tenant_id
      where m.user_id = ${userId}
        and t.deleted_at is null
      order by m.created_at asc
    `;

    const memberships: TenantMembershipSummary[] = [];
    for (const row of rows) {
      if (!isRole(row.role)) {
        continue;
      }

      memberships.push({
        userId: row.user_id,
        tenantId: row.tenant_id,
        tenantSlug: row.tenant_slug,
        tenantName: row.tenant_name,
        role: row.role,
        createdAt: row.created_at,
      });
    }

    return memberships;
  } finally {
    await dbClient.close().catch(() => undefined);
  }
}

export async function resolveActiveTenantForUser(
  userId: string,
  signedCookieValue: string | null | undefined,
): Promise<ActiveTenantResolution | null> {
  const memberships = await listUserTenantMemberships(userId);
  if (memberships.length === 0) {
    return null;
  }

  const signed = await readSignedTenantCookie(signedCookieValue, userId);
  if (signed) {
    const matchingMembership = memberships.find(
      (membership) => membership.tenantId === signed.tenantId,
    );
    if (matchingMembership) {
      return {
        activeMembership: matchingMembership,
        memberships,
        shouldRefreshCookie: false,
      };
    }
  }

  const fallbackMembership = [...memberships].sort(compareMembershipPriority)[0];
  if (!fallbackMembership) {
    return null;
  }

  return {
    activeMembership: fallbackMembership,
    memberships,
    shouldRefreshCookie: true,
  };
}
