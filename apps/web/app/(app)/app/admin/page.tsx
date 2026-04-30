import { createSupabaseServerClient } from '@/lib/supabase/server.ts';
import { AuthorizationError, TENANT_COOKIE_NAME, requireRoleForUser } from '@/lib/tenant/index.ts';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@hub/ui';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  const cookieStore = await cookies();
  const headersStore = await headers();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const requestId = headersStore.get('x-request-id');

  let activeMembership: Awaited<ReturnType<typeof requireRoleForUser>>;
  try {
    activeMembership = await requireRoleForUser({
      userId: user.id,
      signedTenantCookieValue: cookieStore.get(TENANT_COOKIE_NAME)?.value,
      minimumRole: 'admin',
      action: 'app.admin.view',
      ...(requestId ? { requestId } : {}),
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(`/app?error=${error.code}`);
    }

    throw error;
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-6 px-6 py-10">
      <div className="space-y-2">
        <Badge variant="accent">Admin Zone</Badge>
        <h1 className="font-display font-light text-4xl tracking-tight">
          Configurações administrativas
        </h1>
        <p className="text-[var(--color-fg-muted)]">
          Acesso permitido apenas para roles <strong>owner</strong> e <strong>admin</strong>.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contexto autorizado</CardTitle>
          <CardDescription>
            Validação RBAC executada no servidor antes da renderização.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Tenant: <span className="font-medium">{activeMembership.tenantName}</span>
          </p>
          <p>
            Role atual: <span className="font-medium">{activeMembership.role}</span>
          </p>
          <p>
            User ID:{' '}
            <span className="font-mono text-[var(--color-fg-subtle)] text-xs">{user.id}</span>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
