import { getNavigationForRole } from '@/lib/app-shell/navigation.ts';
import { createSupabaseServerClient } from '@/lib/supabase/server.ts';
import { TENANT_COOKIE_NAME, resolveActiveTenantForUser } from '@/lib/tenant/index.ts';
import {
  Badge,
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@hub/ui';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppBreadcrumb } from './_components/app-breadcrumb.tsx';
import { AppNavigation } from './_components/app-navigation.tsx';
import { signOutAction, switchTenantAction } from './actions.ts';

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  const cookieStore = await cookies();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const tenantResolution = await resolveActiveTenantForUser(
    user.id,
    cookieStore.get(TENANT_COOKIE_NAME)?.value,
  );

  if (!tenantResolution) {
    redirect('/login?error=auth_membership_required');
  }

  const activeTenant = tenantResolution.activeMembership;
  const navigation = getNavigationForRole(activeTenant.role);

  return (
    <div className="bg-[var(--color-bg)] text-[var(--color-fg)]">
      <div className="mx-auto grid min-h-dvh w-full max-w-[1440px] lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-[var(--color-border)] border-r lg:flex lg:flex-col">
          <div className="border-[var(--color-border)] border-b px-5 py-4">
            <Link href="/app" className="inline-flex items-center gap-2 text-sm">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
              <span className="font-semibold text-[var(--color-fg)]">Hub Coda</span>
            </Link>
            <p className="mt-2 text-[11px] text-[var(--color-fg-subtle)] uppercase tracking-[0.08em]">
              Tenant ativo
            </p>
            <p className="text-[var(--color-fg)] text-sm">{activeTenant.tenantName}</p>
            <Badge className="mt-2" variant="accent">
              role: {activeTenant.role}
            </Badge>
          </div>

          <AppNavigation className="px-3 py-4" items={navigation} />

          <div className="mt-auto border-[var(--color-border)] border-t px-4 py-4">
            <p className="mb-2 text-[11px] text-[var(--color-fg-subtle)] uppercase tracking-[0.08em]">
              Trocar tenant
            </p>
            <div className="space-y-2">
              {tenantResolution.memberships.map((membership) => {
                const isActive = membership.tenantId === activeTenant.tenantId;

                return (
                  <form
                    key={membership.tenantId}
                    action={switchTenantAction}
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="tenantId" value={membership.tenantId} />
                    <Button
                      type="submit"
                      variant={isActive ? 'primary' : 'secondary'}
                      size="sm"
                      className="w-full justify-start"
                      disabled={isActive}
                    >
                      {membership.tenantName}
                    </Button>
                  </form>
                );
              })}
            </div>

            <form action={signOutAction} className="mt-4">
              <Button type="submit" variant="ghost" className="w-full justify-start">
                Sair da sessão
              </Button>
            </form>
          </div>
        </aside>

        <div className="flex min-h-dvh flex-col">
          <header className="sticky top-0 z-30 border-[var(--color-border)] border-b bg-[color-mix(in_oklch,var(--color-bg)_88%,black)]/90 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="secondary" size="sm" className="lg:hidden">
                      Menu
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader>
                      <SheetTitle>Navegação</SheetTitle>
                      <SheetDescription>
                        Tenant: {activeTenant.tenantName} • Role: {activeTenant.role}
                      </SheetDescription>
                    </SheetHeader>
                    <AppNavigation className="mt-4" items={navigation} />
                  </SheetContent>
                </Sheet>

                <div>
                  <AppBreadcrumb />
                  <p className="text-[var(--color-fg-muted)] text-sm">{activeTenant.tenantName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/app/trpc">Status API</Link>
                </Button>
                {activeTenant.role === 'admin' || activeTenant.role === 'owner' ? (
                  <Button asChild size="sm" variant="ghost">
                    <Link href="/app/admin">Configurações</Link>
                  </Button>
                ) : null}
              </div>
            </div>
          </header>

          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
