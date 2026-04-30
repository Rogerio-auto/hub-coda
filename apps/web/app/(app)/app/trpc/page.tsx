import { createTrpcCaller } from '@/lib/trpc/server-caller.ts';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@hub/ui';

export default async function TrpcPage() {
  const caller = await createTrpcCaller();
  const ping = await caller.system.ping({ echo: 'bootstrap-trpc' });

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-6 px-6 py-10">
      <div className="space-y-2">
        <Badge variant="success">tRPC ativo</Badge>
        <h1 className="font-display font-light text-4xl tracking-tight">
          Primeira procedure executada
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>system.ping</CardTitle>
          <CardDescription>
            Chamada server-side via caller tipado do router principal.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Status: <strong>{ping.ok ? 'ok' : 'erro'}</strong>
          </p>
          <p>
            Echo: <span className="font-mono">{ping.echo ?? 'sem payload'}</span>
          </p>
          <p>
            Request ID: <span className="font-mono">{ping.requestId}</span>
          </p>
          <p>
            Timestamp: <span className="font-mono">{ping.timestamp}</span>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
