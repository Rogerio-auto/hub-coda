# ARCHITECTURE.md — Hub (Coda Comunidade)

**Domínio:** `hub.codacomunidade.com`
**Tipo:** Híbrido (Hardcode + n8n)
**Ownership:** Pessoal (uso interno da comunidade, arquitetura multi-tenant)

---

## Stack e Justificativas

| Tecnologia | Uso | Justificativa |
|---|---|---|
| **TypeScript (strict)** | End-to-end | Type-safety elimina classes inteiras de bugs. Strict + `noUncheckedIndexedAccess` = zero surpresas em runtime. |
| **Next.js 15** | Frontend + API | RSC elimina ~70% do JS no cliente. Server Actions + tRPC cobrem todo CRUD sem BFF adicional. App Router = melhor DX para layouts e loading states. |
| **Tailwind v4** | Styling | Utility-first, zero CSS morto, OKLCH nativo, performance superior ao CSS-in-JS. |
| **shadcn/ui + Radix** | Componentes base | Esqueleto acessível + reestilizado para identidade própria. Radix = primitives sem opinião visual, ARIA-first. |
| **Framer Motion** | Animações | API declarativa, layout animations, scroll-triggered. Curvas customizadas impossíveis com CSS transitions. |
| **Supabase** | DB + Auth + Storage + Realtime | Auth + DB + Storage + Realtime + RLS nativo. Reduz superfície e custo vs. Neon + Clerk separados. |
| **Drizzle ORM** | Data access | Queries SQL explícitas, sem engine binária, sem N+1 acidental, type-safety superior a Prisma, migrations versionáveis. |
| **tRPC** | API layer | Type-safety end-to-end sem codegen. Infer types do backend direto no frontend. |
| **NestJS** | Workers | Workers são processos long-running com DI pesada — NestJS brilha. UI-facing fica em Next.js. |
| **BullMQ** | Filas | Retry exponencial, DLQ, rate limiter por fila, delayed jobs. Proven at scale. |
| **Upstash Redis** | Cache + Queue backend | Pay-per-request, serverless-friendly, scale-to-zero. BullMQ-compatible. |
| **Evolution API** | WhatsApp não-oficial | Abstrai protocolo, webhook nativo, multi-instância, UI de status. Padrão do mercado BR. |
| **Meta Cloud API** | WABA oficial | API oficial para WhatsApp Business. Templates, delivery reports, compliance. |
| **Biome** | Lint + Format | Mais rápido que ESLint + Prettier combinados. Uma ferramenta, zero config conflicts. |
| **Vitest** | Testes | API compatível com Jest, 10-20x mais rápido, ESM nativo, workspace support. |
| **Turborepo** | Monorepo | Cache de build, task orchestration, dependency-aware. Melhor que Nx para projetos TypeScript puros. |
| **Pino** | Logging | JSON structured logs, extremamente rápido, zero overhead em prod. |
| **Zod** | Validação | Schema-first validation, TypeScript inference, composable. Usado em toda borda do sistema. |
| **Resend** | Email transacional | DX excelente, React Email templates, 3k/mês free. |
| **Cloudflare** | DNS + WAF + CDN + R2 | Free tier generoso, WAF protege contra DDoS, R2 para backups (zero egress cost). |
| **class-variance-authority** | Component variants | API declarativa para variantes de componente com type-safety. Substitui lógica condicional de classes. |
| **Storybook + Chromatic** | Component docs + visual review | Catálogo vivo de componentes com testes visuais. Chromatic para review de regressão visual. |
| **Lucide** | Ícones | Ícones outlined consistentes, tree-shakeable, alinhados com estética Linear/Vercel. |

---

## Diagrama de Arquitetura

```
┌──────────────────────────────────────────────────────────────┐
│   Next.js 15 (App Router, RSC, Server Actions, Edge)         │
│   Tailwind v4 + shadcn/ui + Framer Motion + Radix            │
│   Auth: Supabase Auth (PKCE, magic link, TOTP 2FA)           │
└──────────────┬───────────────────────────────────────────────┘
               │ tRPC + Server Actions
┌──────────────▼───────────────────────────────────────────────┐
│                    API Layer (Next.js + tRPC)                │
│  - RBAC middleware  - RLS enforcement  - Zod validation      │
│  - Rate limit (Upstash)   - Audit log                        │
└──────┬────────────────────────────────────────┬──────────────┘
       │                                        │
┌──────▼──────────────┐                ┌────────▼────────────┐
│  Supabase Postgres  │                │  BullMQ (Upstash    │
│  - Drizzle schema   │                │  Redis) workers     │
│  - RLS multi-tenant │◄───────────────│  NestJS standalone  │
│  - Realtime         │                │  em Fly.io          │
│  - Storage (mídias) │                └─────┬───────────────┘
│  - pgvector (futuro)│                      │
└─────────────────────┘                      │
                                ┌────────────┼──────────────────┐
                                │            │                  │
                         ┌──────▼───┐  ┌─────▼──────┐  ┌───────▼────┐
                         │Evolution │  │Meta Cloud  │  │Calendly    │
                         │API (VPS) │  │API (WABA)  │  │(OAuth v2)  │
                         └──────────┘  └────────────┘  └────────────┘

                         ┌──────────┐  ┌────────────┐  ┌────────────┐
                         │Gather v2 │  │Coda API    │  │n8n (VPS)   │
                         └──────────┘  └────────────┘  └────────────┘
```

---

## Estrutura de Pastas

```
hub/
├── apps/
│   ├── web/                    # Next.js 15 — Frontend + API
│   │   ├── app/                # App Router
│   │   │   ├── (auth)/         # Rotas públicas: login, convite
│   │   │   ├── (app)/          # Rotas protegidas: dashboard, leads, etc
│   │   │   ├── api/            # API routes (webhooks, health)
│   │   │   │   ├── webhooks/   # Evolution, Meta, Calendly, Coda
│   │   │   │   ├── health/     # Health check
│   │   │   │   └── v1/         # API pública (ingest)
│   │   │   └── lp/             # Landing pages públicas (ISR)
│   │   ├── lib/                # Utilities específicas do web
│   │   │   ├── trpc/           # tRPC client + server
│   │   │   ├── supabase/       # Supabase client (server + browser)
│   │   │   └── middleware/     # Auth, RBAC, rate limit
│   │   ├── Dockerfile
│   │   ├── .dockerignore
│   │   ├── entrypoint.sh
│   │   └── entrypoint.dev.sh
│   │
│   └── workers/                # NestJS — Background jobs
│       ├── src/
│       │   ├── queues/         # BullMQ queue definitions
│       │   ├── processors/     # Job processors
│       │   │   ├── waba-sender.ts
│       │   │   ├── group-sender.ts
│       │   │   ├── lead-ingest.ts
│       │   │   └── template-sync.ts
│       │   └── main.ts
│       ├── Dockerfile
│       ├── .dockerignore
│       ├── entrypoint.sh
│       └── entrypoint.dev.sh
│
├── packages/
│   ├── db/                     # Drizzle schemas + migrations
│   │   ├── schema/
│   │   │   ├── tenancy.ts
│   │   │   ├── leads.ts
│   │   │   ├── messaging.ts
│   │   │   ├── landing.ts
│   │   │   └── integrations.ts
│   │   ├── migrations/
│   │   ├── seed.ts
│   │   ├── client.ts           # DB client factory
│   │   └── drizzle.config.ts
│   │
│   ├── ui/                     # Design system (@hub/ui) — ver DESIGN_SYSTEM.md
│   │   ├── src/
│   │   │   ├── tokens/         # color.css, typography.css, layout.css, motion.ts
│   │   │   ├── primitives/     # Button, Input, Badge, Dialog, Sheet, etc
│   │   │   ├── composites/     # DataTable, CommandPalette, AudienceBuilder, etc
│   │   │   ├── utils.ts        # cn(), token helpers
│   │   │   └── index.ts        # barrel export
│   │   ├── .storybook/         # Storybook config
│   │   └── package.json
│   │
│   ├── shared/                 # Lógica compartilhada
│   │   ├── schemas/            # Zod schemas para bordas
│   │   ├── phone/              # Normalizador E.164
│   │   ├── clients/            # Meta WABA, Evolution wrappers
│   │   ├── types/              # Types compartilhados
│   │   ├── constants.ts
│   │   └── index.ts
│   │
│   └── config/                 # Configs compartilhadas
│       ├── biome.json
│       ├── tsconfig.base.json
│       └── tailwind.preset.ts
│
├── docker-compose.yml          # Prod-like (Postgres, Redis)
├── docker-compose.override.yml # Dev overrides (volumes, hot reload)
├── turbo.json
├── pnpm-workspace.yaml
├── biome.json
├── .env.example
├── .gitignore
├── PRD.md
├── ARCHITECTURE.md
├── TASKS.md
└── README.md
```

---

## Ports e Serviços

| Serviço | Porta | Ambiente |
|---|---|---|
| Next.js (web) | 3000 | Dev + Prod |
| Postgres (Supabase local) | 5432 | Dev |
| Redis (Upstash local) | 6379 | Dev |
| Workers (NestJS) | — (sem HTTP) | Dev + Prod |
| Evolution API | 8080 | VPS Hetzner |
| n8n | 5678 | VPS Hetzner |

---

## Decisões de Segurança

| Decisão | Razão |
|---|---|
| **RLS em toda tabela** | Multi-tenant isolation no nível do banco. Mesmo que o código falhe, o banco protege. |
| **Service role apenas em workers** | Frontend nunca usa service role. Conexões passam por RLS. |
| **HMAC-SHA256 em webhooks** | Previne forjamento de webhooks. Timestamp ≤ 5min previne replay. |
| **Idempotency keys** | Todo webhook e job tem chave única. Zero processamento duplicado. |
| **TOTP 2FA obrigatório** | Owner e admin DEVEM ter 2FA. Protege contra account takeover. |
| **Cookies assinados (httpOnly, secure, sameSite)** | Previne XSS cookie theft, CSRF. |
| **CSP estrito** | Previne XSS via injection de scripts. |
| **Rate limiting em camadas** | IP-level (Cloudflare) + App-level (Upstash) + Tenant-level. |
| **Credentials encriptadas (pgsodium)** | API keys de terceiros encriptadas em repouso. |
| **Non-root Docker** | Containers rodam como user `app`. Previne escalation. |
| **Multi-stage Docker build** | Imagem final não tem ferramentas de build. Superfície mínima. |
| **Zero secrets no código** | Tudo via env var. `.env` no `.gitignore`. `.env.example` com placeholders. |
| **Audit log append-only** | Toda ação sensível registrada. Sem update/delete no log. |
| **LGPD by design** | Base legal por lead, consent log, endpoints de portabilidade e deleção. |

---

## Design System

O design system completo está documentado em [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).

**Resumo:** Dark-first, OKLCH tokens, Geist Sans/Mono + Fraunces display, grid 4px, corpo UI 13px. Accent âmbar/lima (`oklch(0.82 0.17 85)`) dialogando com a identidade visual do Coda Comunidade. shadcn/ui como esqueleto, 100% reestilizado. Motion com curvas autorais via Framer Motion. Duas densidades (comfortable/compact). WCAG 2.2 AA mínimo.

---

## Como Rodar

### Pré-requisitos
- Node.js 20+
- pnpm 9+
- Docker + Docker Compose

### Quick Start

```bash
# 1. Clone e instale
git clone <repo-url> && cd hub
pnpm install

# 2. Ambiente
cp .env.example .env
# Preencha as variáveis no .env

# 3. Suba os serviços locais
docker compose up -d

# 4. Rode as migrations
pnpm db:migrate

# 5. Seed (opcional, dev only)
pnpm db:seed

# 6. Dev
pnpm dev
```

Acesse `http://localhost:3000`.

---

## Custo Estimado em Produção

| Serviço | Custo mensal |
|---|---|
| Supabase Pro | R$ 135 |
| Vercel (Hobby → Pro conforme tráfego) | R$ 0–100 |
| Fly.io (workers) | R$ 0–50 |
| Upstash Redis | R$ 0–30 |
| Hetzner CX22 (Evolution + n8n) | R$ 45 |
| Cloudflare (DNS + WAF + R2) | R$ 0 |
| Resend (email) | R$ 0–20 |
| Domínio + TLS | R$ 5 |
| **Total estimado** | **R$ 230–385/mês** |
| **Budget aprovado** | **R$ 500/mês** |
