import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseRouteClient } from '@/lib/supabase/route.ts';
import { normalizeNextPath } from '@/lib/supabase/navigation.ts';
import { resolveActiveTenantForUser, setSignedTenantCookie } from '@/lib/tenant/index.ts';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const nextPath = normalizeNextPath(requestUrl.searchParams.get('next'));

  if (!code) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'auth_callback_failed');
    return NextResponse.redirect(loginUrl);
  }

  const redirectUrl = new URL(nextPath, request.url);
  const response = NextResponse.redirect(redirectUrl);
  const supabase = createSupabaseRouteClient(request, response);
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'auth_callback_failed');
    return NextResponse.redirect(loginUrl);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'auth_user_not_found');
    return NextResponse.redirect(loginUrl);
  }

  const activeTenant = await resolveActiveTenantForUser(
    user.id,
    request.cookies.get('__tenant')?.value,
  );

  if (!activeTenant) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'auth_membership_required');
    return NextResponse.redirect(loginUrl);
  }

  await setSignedTenantCookie(response, {
    tenantId: activeTenant.activeMembership.tenantId,
    userId: user.id,
  });

  return response;
}
