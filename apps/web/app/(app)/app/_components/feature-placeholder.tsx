import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@hub/ui';

export function FeaturePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-8">
      <div className="space-y-2">
        <Badge variant="accent">Fase 2</Badge>
        <h1 className="font-display font-light text-4xl tracking-tight">{title}</h1>
        <p className="max-w-2xl text-[var(--color-fg-muted)]">{description}</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Módulo em construção</CardTitle>
          <CardDescription>
            Estrutura de navegação e shell já estão ativas. A implementação de domínio será feita
            nas próximas tarefas.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-[var(--color-fg-subtle)] text-sm">
          Próximo passo recomendado: adicionar router tRPC, tabela/lista inicial e mutações do
          módulo.
        </CardContent>
      </Card>
    </section>
  );
}
