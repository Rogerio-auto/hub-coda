# CLAUDE.md — Hub (Coda Comunidade)

> Contexto de projeto para agentes AI. Leia inteiro antes de qualquer ação.

## O que é o Hub

Sistema centralizado de leads, disparos WhatsApp (WABA + Evolution), landing pages e integrações para a Coda Comunidade. Multi-tenant, dark-first, world-class.

- **Domínio:** `hub.codacomunidade.com`
- **Tipo:** Híbrido (código + n8n para automações leves)
- **Docs:** `PRD.md` (produto), `ARCHITECTURE.md` (técnico), `DESIGN_SYSTEM.md` (UI), `TASKS.md` (progresso)

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 15 (App Router, RSC, Server Actions), React 19 |
| Styling | Tailwind v4, shadcn/ui (100% reestilizado), Radix primitives, Framer Motion |
| API | tRPC (type-safe end-to-end) |
| Workers | NestJS standalone (sem HTTP), BullMQ, Upstash Redis |
| Database | Supabase (Postgres 16 + Auth + Storage + Realtime), Drizzle ORM |
| Validation | Zod em toda borda do sistema |
| Lint/Format | Biome (não ESLint, não Prettier) |
| Testes | Vitest |
| Monorepo | Turborepo + pnpm workspaces |
| Logging | Pino (structured JSON) |
| CI | GitHub Actions |

## Estrutura do Monorepo

```
apps/web/          → Next.js 15 — Frontend + API + webhooks
apps/workers/      → NestJS — Background jobs (BullMQ)
packages/db/       → Drizzle schemas, migrations, client (@hub/db)
packages/ui/       → Design system, tokens, componentes (@hub/ui)
packages/shared/   → Zod schemas, phone normalizer, types, logger (@hub/shared)
packages/config/   → Configs compartilhadas (Biome, TS, Tailwind) (@hub/config)
```

## Comandos

```bash
pnpm dev              # Sobe tudo (turbo)
pnpm build            # Build de todos os packages
pnpm lint             # Biome check
pnpm lint:fix         # Biome check --write
pnpm typecheck        # TypeScript check em todos os packages
pnpm test             # Vitest em todos os packages
pnpm db:generate      # Drizzle generate migration
pnpm db:migrate       # Aplica migrations
pnpm db:seed          # Seed de dados de dev
docker compose up -d  # Postgres + Redis locais
```

## Regras Invioláveis

### TypeScript
- `strict: true` em tudo. Zero `any`. Zero `as` desnecessário.
- `noUncheckedIndexedAccess: true`. Toda indexação é potencialmente `undefined`.
- `exactOptionalPropertyTypes: true`. `undefined` e ausência são coisas diferentes.
- Types explícitos em exports públicos. Inference ok em implementação interna.

### Código
- **Biome** é o único linter/formatter. Nunca ESLint. Nunca Prettier.
- Imports organizados automaticamente pelo Biome. Não reordene manualmente.
- Single quotes para strings, double quotes para JSX attributes.
- Trailing commas everywhere. Semicolons always.
- Line width: 100 caracteres.
- Arquivos `.ts`/`.tsx` — nunca `.js`/`.jsx`.

### Database (Drizzle + Supabase)
- **RLS em toda tabela multi-tenant.** Se cria tabela, cria policy.
- `tenant_id` obrigatório em toda tabela de dados (exceto `tenants` e `users`).
- Queries via Drizzle — nunca SQL raw a menos que estritamente necessário.
- Migrations versionadas. Nunca `db push` em produção.
- `audit_log` é append-only: INSERT only, sem UPDATE, sem DELETE.

### Validação
- **Zod em toda borda**: inputs de API (tRPC), webhooks, workers, formulários.
- Schemas Zod vivem em `@hub/shared/schemas`.
- Nunca confie em dados externos sem validação.

### Segurança
- **Zero secrets no código.** Tudo via env var. `.env` no `.gitignore`.
- HMAC-SHA256 em todo webhook recebido. Timestamp ≤ 5min.
- Cookies: `httpOnly`, `secure`, `sameSite=lax`.
- CSP estrito no Next.js. Rate limiting em Upstash.
- Non-root em Docker containers. Multi-stage builds.
- `pnpm audit` limpo — zero HIGH/CRITICAL.

### Testes
- Nenhuma task é "done" sem testes.
- Coverage mínimo: 80% statements, 100% em `@hub/shared` (normalização, dedupe).
- Testes usam Vitest. Nunca Jest.

### Qualidade
- Zero `TODO` no código. Se precisa fazer, faz ou cria task no `TASKS.md`.
- Zero placeholders. Todo arquivo tem conteúdo real.
- Zero `console.log`. Usa Pino logger com contexto (tenant_id, request_id).
- Toda mutação sensível registra em `audit_log`.

## Design System

Spec completa em `DESIGN_SYSTEM.md`. Resumo:

- **Tokens OKLCH** — dark-first. Nunca hex, nunca rgb no código. Só CSS variables.
- **Fonts:** Geist Sans (UI), Geist Mono (code), Fraunces (display editorial — só H1/landing).
- **Corpo UI:** 13px (`--text-sm`). Grid base 4px.
- **Accent:** `oklch(0.82 0.17 85)` — âmbar/lima. Max 1-2 instâncias por viewport.
- **Componentes:** shadcn/ui como esqueleto, 100% reestilizado. `class-variance-authority` para variants.
- **Ícones:** Lucide (outlined, 18px).
- **Motion:** Framer Motion com curvas autorais. Max 2 propriedades simultâneas. `prefers-reduced-motion` respeitado.
- **Acessibilidade:** WCAG 2.2 AA mínimo. Focus ring sempre visível. Navegação por teclado 100%.

## Multi-tenancy

- Isolamento via RLS no Postgres + `tenant_id` em contexto do request.
- Cookie `__tenant` assinado resolve o tenant ativo.
- Service role **só em workers**. Frontend nunca usa service role.
- Roles: `owner`, `admin`, `operator`, `viewer`. RBAC via middleware.

## Webhooks Recebidos

| Fonte | Rota | Auth |
|-------|------|------|
| Meta WABA | `/api/webhooks/meta` | HMAC (app_secret) |
| Evolution | `/api/webhooks/evolution` | HMAC (webhook_secret) |
| Calendly | `/api/webhooks/calendly` | HMAC (signing_key) |
| Coda | `/api/webhooks/coda` | HMAC (webhook_secret) |

Todos idempotentes por event_id/message_id.

## Workers (BullMQ)

| Queue | Processor | Concurrency |
|-------|-----------|-------------|
| `waba.send` | waba-sender | 5, 20/min |
| `group.send` | group-sender | 1, throttled + jitter |
| `waba.sync-templates` | template-sync | 1 |
| `lead.ingest` | lead-ingest | 10 |

Retry exponencial (5 attempts, 2s base). DLQ habilitado.

## Progresso do Projeto

O `TASKS.md` é a fonte da verdade. Antes de trabalhar:
1. Leia `TASKS.md` inteiro para entender o estado atual.
2. Marque a task como `[→]` com `@started: YYYY-MM-DD` antes de começar.
3. Marque como `[x]` com `@done: YYYY-MM-DD` ao completar.
4. Registre mudanças no Changelog do `TASKS.md`.

## Não Faça

- Não instale ESLint, Prettier, Jest ou qualquer ferramenta já coberta pelo stack.
- Não use `any`, `as any`, `@ts-ignore`, `@ts-expect-error` (exceto em tipos de terceiros).
- Não crie arquivos `.js` ou `.jsx`. Tudo é TypeScript.
- Não faça `db push` — use migrations (`db:generate` + `db:migrate`).
- Não use cores hex/rgb direto. Use tokens CSS do design system.
- Não faça `console.log`. Use o logger de `@hub/shared/logger`.
- Não commite `.env`. Só `.env.example` com placeholders.
- Não pule testes. Não pule RLS. Não pule audit log.
- Não use `fetch` direto para APIs externas — use os clients tipados em `@hub/shared/clients`.
