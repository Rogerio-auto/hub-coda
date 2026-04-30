# Hub

Plataforma multi-tenant para centralizar leads, automatizar disparos (WABA oficial + Evolution) e orquestrar integrações da **Coda Comunidade**.

- **Domínio:** `hub.codacomunidade.com`
- **Execução:** híbrida (hardcode + n8n)
- **Ownership:** pessoal, uso interno da comunidade
- **Stack completa:** TypeScript · Next.js 15 · NestJS · Supabase · Drizzle · BullMQ · Evolution API

Veja **[docs/PRD.md](./docs/PRD.md)** para o produto, **[ARCHITECTURE.md](./ARCHITECTURE.md)** para as decisões técnicas, **[TASKS.md](./TASKS.md)** para o progresso e **[docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md)** para o setup operacional.

---

## Pré-requisitos

- Node.js **≥ 22.0** (LTS)
- pnpm **≥ 9.15**
- Docker + Docker Compose

---

## Quick start

```bash
# 1. Instalar dependências
pnpm install

# 2. Configurar env
cp .env.example .env
# preencher os valores sensíveis

# 3. Subir infra local (Postgres + Redis)
docker compose up -d

# 4. Migrations + seed
pnpm db:migrate
pnpm db:seed

# 5. Dev
pnpm dev
```

App web em [http://localhost:3000](http://localhost:3000).

---

## Scripts

| Comando | Descrição |
|---|---|
| `pnpm dev` | Sobe todos os apps em modo dev (Turbo) |
| `pnpm build` | Build de produção de todos os packages |
| `pnpm lint` | Biome lint em todo o repo |
| `pnpm lint:fix` | Biome lint com autofix |
| `pnpm typecheck` | TypeScript strict em todos os packages |
| `pnpm test` | Vitest em todos os packages |
| `pnpm test:coverage` | Cobertura consolidada dos packages base |
| `pnpm db:generate` | Gera nova migration a partir do schema Drizzle |
| `pnpm db:migrate` | Aplica migrations pendentes |
| `pnpm db:seed` | Popula DB com dados de dev |
| `pnpm db:check` | Valida sync entre schema e migrations |
| `pnpm storybook:build` | Gera o Storybook estático do design system |

---

## Monorepo

```
apps/
  web/        — Next.js 15 (frontend + API via tRPC)
  workers/    — NestJS standalone (BullMQ processors)

packages/
  db/         — Drizzle schemas, migrations, policies RLS
  ui/         — Design system (hub/ui): primitives, tokens, theme
  shared/     — Zod schemas, normalizador E.164, clients, logger
  config/     — tsconfig base, biome preset, tailwind preset
```

---

## Segurança

Este projeto nasceu com segurança como fundação:

- **RLS** em toda tabela multi-tenant
- **Multi-stage Dockerfiles** com usuário não-root
- **Zero secrets em código** — tudo via env var, `.env` no gitignore
- **HMAC-SHA256** em todos os webhooks (in e out)
- **Idempotency keys** em jobs e webhooks
- **Security headers** (CSP, HSTS, etc) configurados no Next
- **Rate limiting** em camadas (Cloudflare → Upstash → tenant)

Para validar: `/hm-security` (skill interna Higher Mind).

---

## Fluxo de trabalho

- Branch principal: `main` (protegida, PRs only)
- CI obrigatório: lint + typecheck + test + drizzle check
- Regressão visual: workflow `Chromatic` em PR quando `CHROMATIC_PROJECT_TOKEN` estiver configurado
- Todo PR passa por `/hm-engineer` + `/hm-designer` antes de merge
- `TASKS.md` é fonte da verdade de progresso — manter atualizado

---

© Higher Mind · Rogério Viana
