import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@hub/ui';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start justify-center gap-10 px-6 py-16">
      <div className="space-y-4">
        <Badge variant="accent">Sprint 0 — Fundação</Badge>
        <h1 className="font-display text-5xl font-light leading-[1.05] tracking-tight text-[var(--color-fg)] sm:text-6xl">
          Hub
        </h1>
        <p className="max-w-2xl text-[var(--color-fg-muted)]">
          Plataforma multi-tenant para centralizar leads, automatizar disparos e orquestrar
          integrações da Coda Comunidade.
        </p>
      </div>

      <div className="grid w-full gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>Infra local + fundação do monorepo</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Badge variant="success">Scaffold pronto</Badge>
            <Badge variant="info">Security-first</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximos passos</CardTitle>
            <CardDescription>Sprint 1–2 · Auth, leads, design system</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Button size="sm" variant="secondary">
              Ver TASKS.md
            </Button>
            <Button size="sm" variant="ghost">
              Ver ARCHITECTURE
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
