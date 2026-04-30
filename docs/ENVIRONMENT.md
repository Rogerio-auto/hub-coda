# Ambiente e Operação Local

Este documento fecha a base operacional mínima da Fase 0. O objetivo é permitir que qualquer engenheiro suba o Hub localmente, aplique migrations, popule dados de dev e valide webhooks sem depender de contexto implícito.

## 1. Pré-requisitos

- Node.js `>= 22`
- pnpm `>= 9.15`
- Docker Desktop com Compose
- Porta `3000` livre para `apps/web`
- Portas do `docker-compose.yml` livres para Postgres e Redis

## 2. Variáveis de ambiente

Copie `.env.example` para `.env`. As chaves abaixo são as mínimas para boot local consistente.

### Obrigatórias para boot

| Variável | Uso | Onde |
|---|---|---|
| `DATABASE_URL` | conexão principal da aplicação | web, workers, scripts |
| `DATABASE_URL_DIRECT` | conexão direta para migration/seed | `pnpm db:migrate`, `pnpm db:seed` |
| `REDIS_URL` | BullMQ e rate limit | web, workers |
| `UPSTASH_REDIS_REST_URL` | rate limiting no middleware | web |
| `UPSTASH_REDIS_REST_TOKEN` | rate limiting no middleware | web |
| `NEXT_PUBLIC_APP_URL` | URLs absolutas e callbacks | web |

### Obrigatórias para autenticação e webhooks reais

| Variável | Uso |
|---|---|
| `SUPABASE_URL` | autenticação e realtime |
| `SUPABASE_ANON_KEY` | cliente web |
| `SUPABASE_SERVICE_ROLE_KEY` | workers e tarefas privilegiadas |
| `META_APP_SECRET` | HMAC do webhook Meta |
| `EVOLUTION_WEBHOOK_SECRET` | HMAC do webhook Evolution |
| `CALENDLY_SIGNING_KEY` | HMAC do webhook Calendly |
| `CODA_WEBHOOK_SECRET` | HMAC do webhook Coda |

### Opcionais, mas recomendadas

| Variável | Uso |
|---|---|
| `CHROMATIC_PROJECT_TOKEN` | regressão visual em PR |
| `LOG_LEVEL` | granularidade do Pino |
| `SENTRY_DSN` | telemetria de erro |
| `N8N_BASE_URL` | callbacks outbound para automações híbridas |

## 3. Sequência operacional mínima

```bash
pnpm install
docker compose up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Ordem obrigatória:

1. `docker compose up -d` antes de qualquer script do banco.
2. `pnpm db:migrate` sempre antes de `pnpm db:seed`.
3. `pnpm dev` apenas depois de Postgres, Redis e migrations consistentes.

## 4. Rotina por superfície

### Banco

- `pnpm db:generate`: gera migration nova a partir do schema Drizzle.
- `pnpm db:migrate`: aplica migrations e policies SQL em ordem alfabética.
- `pnpm db:check`: valida drift entre schema e migrations.
- `pnpm db:seed`: popula tenant `dev`, usuários por role, tags, leads e campanhas de exemplo.

### Web

- `pnpm --filter @hub/web dev`: sobe só o app web.
- Middleware já injeta `request_id`, headers de segurança e rate limit Upstash.
- Storybook: `pnpm storybook` para inspeção local do design system.

### Workers

- `pnpm --filter @hub/workers dev`: inicia apenas os workers.
- Worker usa `REDIS_URL`, `DATABASE_URL` e chaves de integração específicas de fila e provedor.

## 5. Validação mínima depois do boot

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook:build
```

Se precisar validar cobertura dos packages-base:

```bash
pnpm test:coverage
```

## 6. Webhooks fake para desenvolvimento

Use payloads assinados localmente. O fluxo mínimo é sempre: gerar timestamp recente, assinar `timestamp.payload` com HMAC-SHA256 e enviar para a rota correta.

Rotas disponíveis:

- `POST /api/webhooks/meta`
- `POST /api/webhooks/evolution`
- `POST /api/webhooks/calendly`
- `POST /api/webhooks/coda`

Exemplo com PowerShell para um webhook fake da Evolution:

```powershell
$timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$payload = '{"event":"message.created","message_id":"dev-1"}'
$secret = $env:EVOLUTION_WEBHOOK_SECRET
$data = "$timestamp.$payload"
$hmac = New-Object System.Security.Cryptography.HMACSHA256 ([Text.Encoding]::UTF8.GetBytes($secret))
$signature = ($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($data)) | ForEach-Object { $_.ToString('x2') }) -join ''

Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/webhooks/evolution' -Headers @{
  'x-webhook-timestamp' = "$timestamp"
  'x-webhook-signature' = $signature
  'content-type' = 'application/json'
} -Body $payload
```

## 7. Falhas comuns

- `DATABASE_URL is required`: `.env` não foi carregado ou não contém `DATABASE_URL` e `DATABASE_URL_DIRECT`.
- `seed must never run in production`: `NODE_ENV=production` ativo na sessão do terminal.
- Rate limit falhando no boot do web: revisar `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.
- Webhook rejeitado por assinatura: timestamp acima de 5 minutos ou segredo incorreto.