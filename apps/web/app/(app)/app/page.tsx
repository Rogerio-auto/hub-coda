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
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-8">
      <div className="space-y-3">
        <Badge variant="success">Sessão ativa • Tenant: {activeTenant.tenantName}</Badge>
        <h1 className="font-display font-light text-5xl tracking-tight">Dashboard</h1>
        <p className="text-[var(--color-fg-muted)]">
          Casca da aplicação ativa com navegação, contexto de tenant e ações por role.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Identidade autenticada</CardTitle>
          <CardDescription>Contexto atual da sessão autenticada.</CardDescription>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Atalhos de operação</CardTitle>
          <CardDescription>
            Ações principais para validar a infraestrutura da plataforma neste ambiente.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild variant="secondary">
            <Link href="/app/leads">Abrir Leads</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/app/campaigns">Abrir Campanhas</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/app/landing-pages">Abrir Landing Pages</Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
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

      <Card>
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
    </section>
  );
}
