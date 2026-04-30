'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server.ts';
import {
  TENANT_COOKIE_NAME,
  buildTenantCookieOptions,
  createSignedTenantCookie,
  listUserTenantMemberships,
} from '@/lib/tenant/index.ts';

const switchTenantSchema = z.object({
  tenantId: z.string().uuid('tenant_id inválido'),
});

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  const cookieStore = await cookies();
  cookieStore.delete(TENANT_COOKIE_NAME);

  redirect('/login');
}

export async function switchTenantAction(formData: FormData) {
  const parsed = switchTenantSchema.safeParse({
    tenantId: formData.get('tenantId'),
  });

  if (!parsed.success) {
    redirect('/app?error=tenant_invalid');
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const memberships = await listUserTenantMemberships(user.id);
  const selectedMembership = memberships.find((membership) => membership.tenantId === parsed.data.tenantId);

  if (!selectedMembership) {
    redirect('/app?error=tenant_forbidden');
  }

  const signedCookie = await createSignedTenantCookie({
    tenantId: selectedMembership.tenantId,
    userId: user.id,
  });

  if (!signedCookie) {
    throw new Error('TENANT_COOKIE_SECRETS or AUTH_SECRET must be configured');
  }

  const cookieStore = await cookies();
  cookieStore.set(TENANT_COOKIE_NAME, signedCookie, buildTenantCookieOptions());

  redirect('/app');
}
