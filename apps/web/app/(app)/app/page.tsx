import { createSupabaseServerClient } from '@/lib/supabase/server.ts';
import {
  TENANT_COOKIE_NAME,
  hasRequiredRole,
  resolveActiveTenantForUser,
} from '@/lib/tenant/index.ts';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@hub/ui';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOutAction, switchTenantAction } from './actions.ts';

export default async function AppPage() {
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
  const canAccessAdminZone = hasRequiredRole(activeTenant.role, 'admin');

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <div className="space-y-3">
        <Badge variant="success">Sessão ativa • Tenant: {activeTenant.tenantName}</Badge>
        <h1 className="font-display font-light text-5xl tracking-tight">Hub App</h1>
        <p className="text-[var(--color-fg-muted)]">
          Você está autenticado e dentro da área protegida.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Identidade autenticada</CardTitle>
          <CardDescription>Contexto inicial da Fase 1 para Auth + Tenancy.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--color-fg-subtle)]">User ID</dt>
              <dd className="font-mono text-[11px] text-[var(--color-fg-muted)]">{user.id}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--color-fg-subtle)]">E-mail</dt>
              <dd className="text-[var(--color-fg)]">{user.email ?? 'não informado'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--color-fg-subtle)]">Tenant ativo</dt>
              <dd className="text-[var(--color-fg)]">{activeTenant.tenantName}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--color-fg-subtle)]">Role</dt>
              <dd className="text-[var(--color-fg)]">{activeTenant.role}</dd>
            </div>
          </dl>

          <form action={signOutAction}>
            <Button type="submit" variant="secondary">
              Sair da sessão
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Trocar tenant</CardTitle>
          <CardDescription>
            Apenas tenants vinculados ao usuário autenticado podem ser selecionados.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {tenantResolution.memberships.map((membership) => {
            const isActive = membership.tenantId === activeTenant.tenantId;

            return (
              <form
                key={membership.tenantId}
                action={switchTenantAction}
                className="flex items-center gap-3"
              >
                <input type="hidden" name="tenantId" value={membership.tenantId} />
                <Button
                  type="submit"
                  variant={isActive ? 'primary' : 'secondary'}
                  disabled={isActive}
                >
                  {membership.tenantName}
                </Button>
                <span className="text-[var(--color-fg-subtle)] text-xs">{membership.role}</span>
                {isActive ? <Badge variant="accent">Ativo</Badge> : null}
              </form>
            );
          })}
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Acesso administrativo</CardTitle>
          <CardDescription>
            Área protegida por RBAC com mínimo de role <strong>admin</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {canAccessAdminZone ? (
            <Button asChild variant="secondary">
              <Link href="/app/admin">Abrir área admin</Link>
            </Button>
          ) : (
            <p className="text-[var(--color-fg-subtle)] text-sm">
              Sua role atual ({activeTenant.role}) não possui acesso administrativo.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>API type-safe</CardTitle>
          <CardDescription>
            Bootstrap de tRPC com context de sessão, tenant, request id e logger.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="secondary">
            <Link href="/app/trpc">Abrir página de validação tRPC</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
