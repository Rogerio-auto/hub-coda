import { createLogger } from '@hub/shared';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies, headers } from 'next/headers';
import { readSupabasePublicConfig } from '../supabase/env.ts';
import { createSupabaseServerClient } from '../supabase/server.ts';
import {
  TENANT_COOKIE_NAME,
  type TenantMembershipSummary,
  resolveActiveTenantForUser,
} from '../tenant/index.ts';

export interface TrpcContext {
  requestId: string;
  logger: {
    info: (message: string, ...args: unknown[]) => void;
    warn: (message: string, ...args: unknown[]) => void;
    error: (message: string, ...args: unknown[]) => void;
  };
  supabase: SupabaseClient | null;
  userId: string | null;
  tenantId: string | null;
  tenantMembership: TenantMembershipSummary | null;
}

export async function createTrpcContext(): Promise<TrpcContext> {
  const headerStore = await headers();
  const cookieStore = await cookies();

  const requestId = headerStore.get('x-request-id') ?? crypto.randomUUID();
  const supabaseConfig = readSupabasePublicConfig();

  let supabase: SupabaseClient | null = null;
  let userId: string | null = null;
  let tenantMembership: TenantMembershipSummary | null = null;

  if (supabaseConfig) {
    supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (!error && user) {
      userId = user.id;
      const activeTenant = await resolveActiveTenantForUser(
        user.id,
        cookieStore.get(TENANT_COOKIE_NAME)?.value,
      );
      tenantMembership = activeTenant?.activeMembership ?? null;
    }
  }

  const logger = createLogger('web.trpc', {
    request_id: requestId,
    tenant_id: tenantMembership?.tenantId ?? null,
    user_id: userId,
  });

  return {
    requestId,
    logger,
    supabase,
    userId,
    tenantId: tenantMembership?.tenantId ?? null,
    tenantMembership,
  };
}
