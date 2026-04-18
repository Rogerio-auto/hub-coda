# TASKS — Hub (Coda Comunidade)

> **Este documento é a fonte da verdade de progresso do projeto.**
> Todo agente de desenvolvimento que atuar neste repositório DEVE atualizar este arquivo ao completar, iniciar ou bloquear qualquer task.

---

## Instruções para Agentes

### Como usar este documento

1. **Antes de começar qualquer trabalho**, leia este arquivo inteiro para entender o estado atual.
2. **Ao iniciar uma task**, mude o status de `[ ]` para `[→]` e adicione `@started: YYYY-MM-DD`.
3. **Ao completar uma task**, mude o status de `[→]` para `[x]` e adicione `@done: YYYY-MM-DD`.
4. **Ao encontrar um blocker**, mude o status para `[!]` e adicione `@blocked: motivo`.
5. **Nunca delete tasks.** Se uma task for cancelada, mude para `[~]` e adicione `@cancelled: motivo`.
6. **Ao criar sub-tasks** durante a execução, adicione sob a task pai com indentação.
7. **Ao encontrar bugs ou débito técnico**, adicione na seção `Backlog Emergente` no final.

### Legenda de Status

| Símbolo | Significado |
|---------|-------------|
| `[ ]` | Não iniciada |
| `[→]` | Em progresso |
| `[x]` | Completa |
| `[!]` | Bloqueada |
| `[~]` | Cancelada |

### Regras Invioláveis

- **Nenhuma task é "done" sem testes.** Se a task envolve lógica, tem teste. Se envolve UI, tem teste visual.
- **TypeScript strict, zero `any`.** Se um agente introduzir `any`, a task não está completa.
- **Zod em toda borda.** Inputs de API, webhooks e workers precisam de validação Zod.
- **RLS em toda tabela multi-tenant.** Se uma tabela nova for criada, precisa de policy.
- **Audit log em toda ação sensível.** Se a task envolve mutação de dados, precisa registrar em `audit_log`.
- **Nenhum secret hardcoded.** Tudo via env var.
- **Todo arquivo que existe tem conteúdo real.** Zero placeholders, zero TODO no código.

### Dependências entre Sprints

```
Sprint 0 (Fundação) ──► Sprint 1-2 (Core) ──► Sprint 3 (WABA)
                                            ──► Sprint 4 (Evolution)
                                            ──► Sprint 5 (Landing Pages)
                        Sprint 1-2 ────────────► Sprint 6 (Integrações)
Sprint 0-6 ───────────────────────────────────► Sprint 7 (Hardening)
```

---

## Sprint 0 — Fundação (3 dias)

> **Objetivo:** Monorepo funcional, CI rodando, DB com schema, infra local com Docker, segurança desde o commit zero.
> **Critério de sucesso:** `pnpm dev` sobe tudo. `pnpm test` passa. `pnpm lint` limpo. `pnpm typecheck` sem erros.

### S0.1 — Monorepo Turborepo

- [ ] **S0.1.1** Inicializar monorepo com Turborepo @started: — @done: —
  - Estrutura: `apps/web`, `apps/workers`, `packages/db`, `packages/ui`, `packages/shared`, `packages/config`
  - `pnpm` como package manager (workspaces)
  - `turbo.json` com pipelines: `build`, `dev`, `lint`, `typecheck`, `test`
  - Root `package.json` com scripts de conveniência
  - **Aceite:** `pnpm install` sem erros, `pnpm turbo run build` executa pipeline

- [ ] **S0.1.2** Configurar TypeScript strict em todos os packages @started: — @done: —
  - `tsconfig.base.json` no root com `strict: true`, `noUncheckedIndexedAccess: true`
  - Cada package herda e estende
  - Path aliases configurados (`@hub/db`, `@hub/ui`, `@hub/shared`, `@hub/config`)
  - **Aceite:** `pnpm typecheck` passa em todos os packages

- [ ] **S0.1.3** Configurar Biome para lint + format @started: — @done: —
  - `biome.json` no root com config opinada
  - Regras: no unused vars, no explicit any, consistent imports, sorted imports
  - Integração com editor (VS Code settings)
  - **Aceite:** `pnpm lint` roda sem erros em todos os packages

- [ ] **S0.1.4** Configurar Vitest @started: — @done: —
  - Config no root com workspace support
  - Coverage com threshold mínimo: 80% statements, 100% para `packages/shared` (normalização, dedupe)
  - Setup files para testes que precisam de env
  - **Aceite:** `pnpm test` executa e passa (mesmo que com 0 testes inicialmente)

### S0.2 — Banco de Dados (Drizzle + Supabase)

- [ ] **S0.2.1** Configurar Drizzle ORM no `packages/db` @started: — @done: —
  - `drizzle.config.ts` apontando para Supabase (via env var)
  - Client factory com connection pool
  - Modo local: string de conexão para Docker Postgres
  - **Aceite:** import de `@hub/db` funciona em `apps/web` e `apps/workers`

- [ ] **S0.2.2** Implementar schema de tenancy (`tenants`, `users`, `memberships`) @started: — @done: —
  - Conforme PRD seção 3.1
  - Types exportados (`Tenant`, `User`, `Membership`, `Role`)
  - Enums como const objects (não string literals soltos)
  - **Aceite:** `pnpm drizzle-kit generate` gera migration válida

- [ ] **S0.2.3** Implementar schema de leads (`leads`, `tags`, `lead_tags`, `lead_events`) @started: — @done: —
  - Conforme PRD seção 3.1
  - Indexes conforme spec (tenant_phone_uniq, tenant_email_uniq, etc)
  - Types TypeScript para `ConsentEvidence`, `CustomFields`
  - **Aceite:** Migration gerada e aplicável

- [ ] **S0.2.4** Implementar schema de messaging (`whatsapp_groups`, `waba_templates`, `campaigns`, `campaign_deliveries`) @started: — @done: —
  - Conforme PRD seção 3.1
  - Types para `CampaignPayload`, `AudienceQuery`, `TemplateVariable`
  - Unique constraint em `campaign_deliveries(campaign_id, lead_id)` — crítico
  - **Aceite:** Migration gerada e aplicável

- [ ] **S0.2.5** Implementar schema de landing pages (`landing_pages`, `landing_submissions`) @started: — @done: —
  - Conforme PRD seção 3.1
  - Types para `LPSchema`, `PixelConfig`, `UtmParams`
  - **Aceite:** Migration gerada e aplicável

- [ ] **S0.2.6** Implementar schema de integrations e audit (`integrations`, `audit_log`) @started: — @done: —
  - Conforme PRD seção 3.1
  - `audit_log` como append-only (sem UPDATE/DELETE policy)
  - **Aceite:** Migration gerada e aplicável

- [ ] **S0.2.7** Escrever RLS policies para todas as tabelas @started: — @done: —
  - Conforme PRD seção 3.2
  - SELECT: qualquer membro do tenant pode ler
  - INSERT/UPDATE/DELETE: owner, admin, operator
  - `audit_log`: INSERT only para authenticated, SELECT para tenant members
  - **Aceite:** SQL de policies em migration separada, testes de isolamento escritos

- [ ] **S0.2.8** Criar seed script para desenvolvimento @started: — @done: —
  - Tenant de teste com slug `dev`
  - Usuário owner, admin, operator, viewer
  - 50 leads com dados realistas BR (nomes, telefones, emails)
  - 5 tags, 3 campanhas (draft, running, completed)
  - **Aceite:** `pnpm db:seed` popula o banco sem erros

- [ ] **S0.2.9** Migration runner automático @started: — @done: —
  - Script que roda `drizzle-kit migrate` no boot (dev) e no deploy (prod)
  - Verificação de migration pendente no health check
  - **Aceite:** `pnpm db:migrate` aplica todas as migrations

### S0.3 — Apps Scaffold

- [ ] **S0.3.1** Scaffold Next.js 15 em `apps/web` @started: — @done: —
  - App Router, RSC, Server Actions
  - `next.config.ts` com `output: 'standalone'` (obrigatório para Docker)
  - Tailwind v4 configurado
  - Geist Sans + Geist Mono + Fraunces fonts
  - Dark-first theme com variáveis OKLCH
  - **Aceite:** `pnpm --filter web dev` sobe na porta 3000

- [ ] **S0.3.2** Scaffold NestJS em `apps/workers` @started: — @done: —
  - Standalone application (sem HTTP, só workers)
  - BullMQ connection factory via Upstash Redis (env var)
  - Logger com Pino estruturado
  - Graceful shutdown
  - **Aceite:** `pnpm --filter workers dev` inicia sem erros

- [ ] **S0.3.3** Setup `packages/shared` @started: — @done: —
  - Zod schemas compartilhados (phone, email, tenant slug, etc)
  - Utility types (`Result<T, E>`, `Paginated<T>`, etc)
  - Constants (roles, event types, campaign statuses)
  - Normalizador de telefone E.164 (conforme PRD seção 4.1)
  - **Aceite:** Importável de `@hub/shared` em web e workers

- [ ] **S0.3.4** Setup `packages/ui` (Design System base) @started: — @done: —
  - shadcn/ui inicializado com tema customizado
  - Variáveis CSS OKLCH dark-first
  - Componentes primitivos: Button, Input, Badge, Card, Dialog, Sheet, Tooltip
  - Typography system (Geist Sans UI, Geist Mono code, Fraunces display)
  - **Aceite:** Componentes renderizam corretamente em `apps/web`

- [ ] **S0.3.5** Setup `packages/config` @started: — @done: —
  - Biome config compartilhada
  - TypeScript config base
  - Tailwind preset compartilhado
  - **Aceite:** Configs importáveis por todos os packages

### S0.4 — Docker & Infra Local

- [ ] **S0.4.1** Docker Compose para desenvolvimento local @started: — @done: —
  - Serviços: Postgres 16 (porta 5432), Redis (porta 6379)
  - Volumes nomeados para dados persistentes
  - Health checks em todos os serviços
  - Network dedicada `hub-network`
  - **Aceite:** `docker compose up -d` sobe banco e cache, `pnpm dev` conecta

- [ ] **S0.4.2** `.env.example` com todos os placeholders @started: — @done: —
  - Categorizado por serviço (DB, Redis, Supabase, Meta, Evolution, etc)
  - Valores placeholder `change-me-*` / `your-*-here`
  - Documentação inline de cada variável
  - **Aceite:** Copiar `.env.example` → `.env` e preencher = funciona

- [ ] **S0.4.3** `.gitignore` completo @started: — @done: —
  - node_modules, .next, dist, .env (não .env.example), .turbo, coverage, etc
  - **Aceite:** `git status` limpo após install/build

- [ ] **S0.4.4** `.dockerignore` em `apps/web` e `apps/workers` @started: — @done: —
  - Conforme SKILL.md hm-init (lista completa)
  - **Aceite:** Arquivo existe com conteúdo correto em cada app

- [ ] **S0.4.5** Dockerfile multi-stage para `apps/web` (Next.js) @started: — @done: —
  - Builder stage + runtime stage
  - Non-root user `app`
  - Standalone output
  - **Aceite:** `docker build -t hub-web apps/web` builda sem erro

- [ ] **S0.4.6** Dockerfile multi-stage para `apps/workers` (NestJS) @started: — @done: —
  - Builder stage + runtime stage
  - Non-root user `app`
  - Sem flags de dev no CMD
  - **Aceite:** `docker build -t hub-workers apps/workers` builda sem erro

- [ ] **S0.4.7** Entrypoints separados dev/prod @started: — @done: —
  - `entrypoint.sh` (prod) e `entrypoint.dev.sh` (dev) em cada app
  - `docker-compose.override.yml` com volume mounts e entrypoints de dev
  - **Aceite:** `docker compose up` = prod mode, `docker compose -f docker-compose.yml -f docker-compose.override.yml up` = dev mode

### S0.5 — CI/CD

- [ ] **S0.5.1** GitHub Actions: CI pipeline @started: — @done: —
  - Trigger: push to main, PR
  - Steps: install → lint (biome) → typecheck → test (vitest) → build
  - Cache de pnpm store e turbo cache
  - **Aceite:** PR verde = tudo passa

- [ ] **S0.5.2** GitHub Actions: migration check @started: — @done: —
  - Verifica que o schema Drizzle está em sync com as migrations
  - `drizzle-kit check` no CI
  - **Aceite:** PR que muda schema sem migration falha no CI

- [ ] **S0.5.3** Dependabot / Renovate config @started: — @done: —
  - Auto-update de deps com PR automático
  - Agrupamento semanal
  - **Aceite:** Config file no repo

### S0.6 — Segurança Fundacional

- [ ] **S0.6.1** Security headers no Next.js @started: — @done: —
  - CSP estrito, HSTS, X-Content-Type-Options, X-Frame-Options
  - Configurável via `next.config.ts` headers
  - **Aceite:** Headers presentes em toda response, validado com `curl -I`

- [ ] **S0.6.2** CORS configurável via env @started: — @done: —
  - Middleware Next.js para CORS
  - Allowed origins via `CORS_ORIGINS` env var (lista separada por vírgula)
  - Default: nenhum origin (deny all)
  - **Aceite:** Requests cross-origin funcionam só com origins configurados

- [ ] **S0.6.3** Rate limiting com Upstash @started: — @done: —
  - Rate limit middleware para rotas públicas (100 req/min por IP)
  - Rate limit em webhooks (200 req/min por IP)
  - Rate limit em API autenticada (1000 req/min por tenant)
  - **Aceite:** 429 retornado quando limite excedido

- [ ] **S0.6.4** `pnpm audit` limpo @started: — @done: —
  - Zero vulnerabilidades HIGH ou CRITICAL
  - Se houver, resolver ou documentar mitigação
  - **Aceite:** `pnpm audit` sem HIGH/CRITICAL

### S0.7 — Documentação

- [ ] **S0.7.1** Criar `ARCHITECTURE.md` @started: — @done: —
  - Stack e justificativa de cada escolha
  - Diagrama de arquitetura
  - Estrutura de pastas explicada
  - Como rodar o projeto
  - Ports e serviços
  - Decisões de segurança
  - **Aceite:** Um engenheiro senior entende o projeto em 10 minutos

- [ ] **S0.7.2** README.md com setup rápido @started: — @done: —
  - Pré-requisitos (Node 20+, pnpm 9+, Docker)
  - Quick start em 3 passos
  - Links para docs detalhados
  - **Aceite:** Dev novo faz setup em 15 minutos

---

## Sprint 1-2 — Core (2 semanas)

> **Objetivo:** Auth funcional, CRUD de leads completo, design system operacional, shell da aplicação.
> **Dependência:** Sprint 0 completo.

### S1.1 — Auth & Multi-tenancy (M1)

- [ ] **S1.1.1** Integrar Supabase Auth no Next.js @started: — @done: —
  - SSR-compatible auth com `@supabase/ssr`
  - Middleware de auth que protege rotas `/app/*`
  - Redirect para login se não autenticado
  - **Aceite:** Login/logout funcional, sessão persiste entre refreshes

- [ ] **S1.1.2** Página de login (email + magic link) @started: — @done: —
  - Design dark-first, tipografia editorial
  - Input de email + botão "Enviar link mágico"
  - Feedback de sucesso/erro com animação
  - Rate limit no envio (1 por minuto por email)
  - **Aceite:** Fluxo completo funciona, email chega, clique loga

- [ ] **S1.1.3** Setup TOTP 2FA para owner/admin @started: — @done: —
  - Enrollment flow com QR code (via Supabase MFA API)
  - Challenge/verify no login
  - Obrigatório para roles `owner` e `admin`, opcional para demais
  - Recovery codes (10, gerados no enrollment)
  - **Aceite:** Não é possível acessar como owner/admin sem 2FA

- [ ] **S1.1.4** Seletor de tenant @started: — @done: —
  - Cookie `__tenant` assinado (httpOnly, secure, sameSite=lax)
  - Middleware que resolve `tenantId` do cookie
  - Se usuário tem 1 tenant → auto-select
  - Se múltiplos → tela de seleção
  - **Aceite:** Requisições sempre carregam `tenantId` no contexto

- [ ] **S1.1.5** Sistema de convites @started: — @done: —
  - Endpoint para owner/admin convidar por email
  - JWT curto (TTL 48h) com payload: `{ tenantId, email, role }`
  - Página de aceitação de convite
  - Se usuário não existe → cria conta + membership
  - Se existe → adiciona membership
  - **Aceite:** Convite funciona end-to-end, JWT expira corretamente

- [ ] **S1.1.6** RBAC middleware @started: — @done: —
  - Middleware reutilizável que valida role do usuário no tenant
  - Decorator/helper: `requireRole(['owner', 'admin'])`
  - Retorna 403 se role insuficiente
  - **Aceite:** Viewer não consegue executar ações de operator, testes de permissão passam

- [ ] **S1.1.7** Testes de isolamento multi-tenant @started: — @done: —
  - Teste: usuário do Tenant A NÃO consegue ver dados do Tenant B
  - Teste: RLS previne acesso direto via SQL
  - Teste: troca de tenant funciona corretamente
  - **Aceite:** 100% dos testes de isolamento passando

### S1.2 — Shell da Aplicação (UI)

- [ ] **S1.2.1** Layout principal da aplicação @started: — @done: —
  - Sidebar com navegação (collapsible)
  - Header com breadcrumb, user menu, tenant selector
  - Main content area com max-width e padding
  - Responsive (sidebar → bottom nav em mobile)
  - Dark theme como default
  - **Aceite:** Shell renderiza, navegação funciona, visual alinhado com Linear/Stripe

- [ ] **S1.2.2** Command Palette (⌘K) @started: — @done: —
  - Dialog global ativado por `⌘K` / `Ctrl+K`
  - Busca por: leads (nome/telefone), páginas do app, ações rápidas
  - Keyboard navigation (↑↓ Enter Esc)
  - Resultados agrupados por categoria
  - **Aceite:** ⌘K abre, busca funciona, navega corretamente

- [ ] **S1.2.3** Sistema de notificações (toast + in-app) @started: — @done: —
  - Toast para feedback imediato (sucesso, erro, info)
  - Lista de notificações persistentes (in-app, baseada em Realtime)
  - Badge de contagem no header
  - **Aceite:** Ações disparam toast, notificações aparecem em realtime

- [ ] **S1.2.4** Empty states ilustrados @started: — @done: —
  - Componente reutilizável `EmptyState` com ilustração, título, descrição, CTA
  - Ilustrações únicas para: leads, campanhas, landing pages, tags
  - **Aceite:** Cada seção sem dados mostra empty state útil e bonito

- [ ] **S1.2.5** Loading states (skeletons) @started: — @done: —
  - Skeleton components para: DataTable, Card, List, Detail page
  - Shimmer animation sutil
  - **Aceite:** Toda transição de loading mostra skeleton, nunca tela em branco

### S1.3 — Leads (M2)

- [ ] **S1.3.1** Normalizador de telefone E.164 @started: — @done: —
  - Implementar conforme PRD seção 4.1 em `packages/shared`
  - Suporte a BR (com/sem DDI, com/sem 9º dígito)
  - **Aceite:** 100% de cobertura de testes, todos os edge cases BR cobertos

- [ ] **S1.3.2** tRPC router para leads CRUD @started: — @done: —
  - `leads.list` (paginado, filtro por tags, busca full-text)
  - `leads.get` (by ID, com timeline de eventos)
  - `leads.create` (normalização + dedupe por phone/email)
  - `leads.update` (partial update, audit log)
  - `leads.delete` (soft delete, audit log)
  - Zod validation em todos os inputs
  - `tenant_id` injetado automaticamente pelo middleware
  - **Aceite:** CRUD completo funcional via tRPC, testes passando

- [ ] **S1.3.3** Busca full-text com pg_trgm @started: — @done: —
  - Index GIN em `leads(full_name, phone_e164, email)` usando `pg_trgm`
  - Query com `similarity()` + threshold
  - Fallback para ILIKE se input curto demais
  - **Aceite:** Busca por nome parcial, telefone parcial retorna resultados relevantes

- [ ] **S1.3.4** Página de listagem de leads @started: — @done: —
  - `DataTable` com colunas: Nome, Telefone, Email, Tags, Fonte, Criado em
  - Virtualização para performance (react-virtual ou tanstack-table virtual)
  - Filtros inline por tag, fonte, data
  - Ordenação por qualquer coluna
  - Seleção múltipla com ações em batch (tag, delete)
  - Busca global no topo
  - **Aceite:** Tabela renderiza 1000+ leads sem lag, filtros funcionam, visual world-class

- [ ] **S1.3.5** Página de detalhe do lead @started: — @done: —
  - Header com nome, telefone, email, tags
  - Timeline de eventos (realtime)
  - Painel lateral com custom fields
  - Ações: editar, adicionar tag, merge, delete
  - **Aceite:** Detalhe carrega, timeline atualiza em realtime

- [ ] **S1.3.6** Formulário de criação/edição de lead @started: — @done: —
  - Sheet lateral (não página inteira)
  - Campos: nome, telefone (com normalização visual), email, tags, custom fields
  - Validação Zod em tempo real
  - Dedupe check antes de salvar (avisa se lead similar existe)
  - **Aceite:** Criar/editar funciona, dedupe detecta duplicatas

- [ ] **S1.3.7** Import CSV @started: — @done: —
  - Upload de arquivo CSV
  - Step 1: Preview das primeiras 10 linhas
  - Step 2: Mapeamento de colunas (drag-and-drop ou select)
  - Step 3: Preview de normalização (mostra o que vai mudar)
  - Step 4: Import com progresso e relatório de erros
  - Processamento server-side via Server Action
  - Dedupe durante import (merge ou skip)
  - **Aceite:** CSV de 2000 linhas importa corretamente, erros reportados, sem duplicatas

- [ ] **S1.3.8** Export CSV/JSON @started: — @done: —
  - Export da lista atual (com filtros aplicados)
  - Respeita LGPD: só exporta leads com consent válido
  - Download como CSV ou JSON
  - Registro em audit_log
  - **Aceite:** Export funciona, audit registrado

- [ ] **S1.3.9** Merge de leads duplicados @started: — @done: —
  - UI para selecionar 2 leads e fazer merge
  - Preview do resultado do merge (qual campo vence)
  - Estratégia: keep most recent, merge tags, merge events
  - Audit log do merge
  - **Aceite:** Merge funciona, dados preservados, audit registrado

- [ ] **S1.3.10** Endpoints LGPD (auto-serviço) @started: — @done: —
  - `GET /api/me/data-export` — retorna todos os dados do lead (by phone/email autenticado)
  - `DELETE /api/me/erase` — soft delete + anonimização
  - Rate limited, autenticado por token de curta duração
  - Registro em audit_log e consent_log
  - **Aceite:** Endpoints funcionam, LGPD art. 18 atendido

### S1.4 — Tags & Segmentação (M3)

- [ ] **S1.4.1** CRUD de tags @started: — @done: —
  - tRPC router: `tags.list`, `tags.create`, `tags.update`, `tags.delete`
  - Tags de sistema (criadas por integrações) são read-only na UI
  - Cores selecionáveis
  - **Aceite:** CRUD funcional, tags de sistema protegidas

- [ ] **S1.4.2** Aplicar/remover tags em leads @started: — @done: —
  - Ação individual e em batch (seleção múltipla na DataTable)
  - Autocomplete de tags existentes
  - **Aceite:** Tags aplicadas aparecem no lead, batch funciona

- [ ] **S1.4.3** Segmentos salvos (AudienceQuery) @started: — @done: —
  - tRPC router para salvar/listar/deletar segmentos
  - `AudienceQuery`: `{ includeTagIds, excludeTagIds, filters: { source?, createdAfter?, createdBefore? } }`
  - **Aceite:** Segmento salva e restaura corretamente

- [ ] **S1.4.4** AudienceBuilder (UI) @started: — @done: —
  - Builder visual de query
  - Include tags (multi-select com autocomplete)
  - Exclude tags (multi-select)
  - Filtros adicionais: fonte, data de criação
  - Preview de count em tempo real (debounced, 500ms)
  - Preview de amostra (5 leads)
  - **Aceite:** Builder funciona, count é preciso, UX fluida

### S1.5 — Observabilidade (M10)

- [ ] **S1.5.1** Logger estruturado com Pino @started: — @done: —
  - Logger factory em `packages/shared`
  - Campos padrão: `tenant_id`, `request_id`, `user_id`, `timestamp`
  - Level configurável via env (dev: debug, prod: info)
  - **Aceite:** Logs estruturados aparecem no console

- [ ] **S1.5.2** Middleware de request_id @started: — @done: —
  - Gera UUID por request, propaga em headers e logs
  - Header: `X-Request-Id`
  - **Aceite:** Toda response tem `X-Request-Id`, logs correlacionam

- [ ] **S1.5.3** Health check endpoint @started: — @done: —
  - `GET /api/health` — verifica DB, Redis
  - Retorna status de cada dependência
  - HTTP 200 se tudo ok, 503 se algum down
  - **Aceite:** Endpoint funciona, reflete estado real das dependências

- [ ] **S1.5.4** Audit log service @started: — @done: —
  - Função `auditLog.record({ tenantId, actorUserId, action, resourceType, resourceId, diff, ip })`
  - Chamada em toda mutação sensível
  - Append-only (sem update/delete)
  - **Aceite:** Mutations registram em audit_log

- [ ] **S1.5.5** Sentry setup (frontend + backend) @started: — @done: —
  - Sentry SDK em `apps/web` (client + server)
  - Error boundaries React com Sentry reporting
  - Source maps upload no build
  - **Aceite:** Erros aparecem no Sentry com stack trace correto

---

## Sprint 3 — WABA (1 semana)

> **Objetivo:** Integração completa com Meta Cloud API, sync de templates, disparo com dedupe e throttle.
> **Dependência:** Sprint 1-2 (leads, tags, audience builder).

### S3.1 — Meta Cloud API Integration (M5)

- [ ] **S3.1.1** Client wrapper para Meta Cloud API @started: — @done: —
  - `packages/shared/meta-waba-client.ts`
  - Métodos: `sendTemplate()`, `getTemplates()`, `getMessageStatus()`
  - Retry com backoff exponencial
  - Rate limit awareness (respeitar headers da Meta)
  - Zod schemas para responses da Meta
  - **Aceite:** Client testável, retries funcionam, types corretos

- [ ] **S3.1.2** Sync de templates WABA @started: — @done: —
  - Job BullMQ: `waba.sync-templates`
  - Fetch `GET /{business_account_id}/message_templates` → upsert em `waba_templates`
  - Trigger: manual + cron a cada 6h
  - **Aceite:** Templates sincronizados, status refletido corretamente

- [ ] **S3.1.3** UI de templates WABA @started: — @done: —
  - Listagem de templates com status (APPROVED/PENDING/REJECTED)
  - Botão de sync manual
  - Preview do template (renderização WhatsApp-like)
  - **Aceite:** Templates listados, preview fiel ao formato WhatsApp

- [ ] **S3.1.4** Worker de disparo WABA @started: — @done: —
  - Conforme PRD seção 4.4
  - BullMQ worker com concurrency=5, limiter 20/min
  - Retry exponencial (5 attempts, 2s base)
  - Insert com `onConflictDoNothing` para dedupe
  - Update delivery status (sent → delivered → read via webhook)
  - **Aceite:** Disparo funciona, deduplicação garante 0% duplicidade, retry funciona

- [ ] **S3.1.5** Webhook de status WABA @started: — @done: —
  - `POST /api/webhooks/meta` com verificação HMAC
  - Processar: `message.sent`, `message.delivered`, `message.read`, `message.failed`
  - Atualizar `campaign_deliveries` com timestamps
  - Idempotência por `message_id`
  - **Aceite:** Status atualiza em realtime, idempotente

- [ ] **S3.1.6** UI de criação de campanha WABA @started: — @done: —
  - Step 1: Nome + seleção de template WABA
  - Step 2: Mapeamento de variáveis do template → campos do lead
  - Step 3: AudienceBuilder (reusar de S1.4.4)
  - Step 4: Agendamento (agora ou data/hora futura)
  - Step 5: Review + confirmar
  - **Aceite:** Campanha criada, validação impede template não-APPROVED, UX fluida

- [ ] **S3.1.7** Dashboard de campanha em tempo real @started: — @done: —
  - Métricas: total, queued, sent, delivered, read, replied, failed
  - Gráfico de progresso ao longo do tempo
  - Lista de deliveries com status individual
  - Atualização via Supabase Realtime
  - **Aceite:** Dashboard atualiza em realtime, números precisos

### S3.2 — Deduplicação Cross-canal

- [ ] **S3.2.1** Implementar build-audience com dedupe @started: — @done: —
  - Conforme PRD seção 4.2
  - Excluir leads que já receberam campanha no mesmo canal na mesma janela
  - `channel_priority` por campanha
  - **Aceite:** Testes de dedupe passam, zero duplicidade garantida

---

## Sprint 4 — Evolution + Grupos (1 semana)

> **Objetivo:** Evolution API integrada, webhook de grupos capturando leads, disparo em grupo com throttle.
> **Dependência:** Sprint 1-2 (leads, tags).

### S4.1 — Evolution API Integration (M4)

- [ ] **S4.1.1** Client wrapper para Evolution API @started: — @done: —
  - `packages/shared/evolution-client.ts`
  - Métodos: `sendText()`, `sendMedia()`, `getGroups()`, `getGroupParticipants()`, `getInstanceStatus()`
  - Retry com backoff
  - **Aceite:** Client testável, métodos funcionam contra Evolution real

- [ ] **S4.1.2** UI de gerenciamento de instâncias Evolution @started: — @done: —
  - Status da instância (connected/disconnected/qr-needed)
  - QR code display para conexão
  - Auto-refresh de status
  - **Aceite:** Status reflete realidade, QR conecta o número

- [ ] **S4.1.3** Webhook Evolution → Hub @started: — @done: —
  - Conforme PRD seção 4.3
  - `POST /api/webhooks/evolution` com auth HMAC
  - Processar: `group.participant.add`, `group.participant.remove`, `connection.update`
  - Idempotência por event_id
  - **Aceite:** Novo participante em grupo → lead criado com tag do grupo

- [ ] **S4.1.4** UI de gerenciamento de grupos @started: — @done: —
  - Listagem de grupos do número conectado
  - Toggle de monitoramento por grupo
  - Configurar auto-tag por grupo
  - **Aceite:** Grupos listados, monitoramento funciona, auto-tag aplica

- [ ] **S4.1.5** Worker de disparo em grupo @started: — @done: —
  - BullMQ worker: `group-send`
  - Throttle configurável + jitter 0–15s entre mensagens
  - Suporte a texto + mídia (imagem, PDF via Supabase Storage)
  - Variáveis `{{nome}}` substituídas por lead data
  - **Aceite:** Mensagem enviada para grupo(s), throttle respeito, mídia funciona

- [ ] **S4.1.6** UI de criação de campanha em grupo @started: — @done: —
  - Seleção multi-grupo
  - MessageComposer com preview WhatsApp-like
  - Variáveis autocomplete
  - Upload de mídia
  - Agendamento
  - **Aceite:** Campanha em grupo criada e enviada corretamente

- [ ] **S4.1.7** Monitor de saúde do número @started: — @done: —
  - Polling periódico do status da instância
  - Se desconectado: pausar campanhas ativas + alertar (Discord webhook + email)
  - Dashboard com histórico de conexão
  - **Aceite:** Desconexão detectada em < 2min, campanhas pausadas, alerta enviado

- [ ] **S4.1.8** Aquecimento de número @started: — @done: —
  - Perfil de envio gradual (dia 1: 10 msgs, dia 2: 20, etc)
  - Configurável por instância
  - Limiter integrado ao BullMQ
  - **Aceite:** Número novo respeita perfil de aquecimento

---

## Sprint 5 — Landing Pages (1 semana)

> **Objetivo:** Builder de LPs com blocos premium, publicação, tracking.
> **Dependência:** Sprint 1-2 (leads).

### S5.1 — Landing Page Builder (M6)

- [ ] **S5.1.1** Schema JSON de landing pages @started: — @done: —
  - Types em `packages/shared`: `LPSchema`, `Block`, `FormField`, `Theme`
  - Blocos: `hero`, `form`, `testimonials`, `faq`, `cta`, `timer`, `features`, `social-proof`
  - Cada bloco tem props tipadas + variants
  - **Aceite:** Schema permite descrever qualquer LP do escopo

- [ ] **S5.1.2** Componentes de renderização dos blocos @started: — @done: —
  - React components para cada tipo de bloco
  - Props-driven, sem estado interno
  - Responsive (mobile-first)
  - Acessíveis (ARIA, contraste, keyboard nav)
  - Animações com Framer Motion (scroll-triggered)
  - **Aceite:** Cada bloco renderiza corretamente, Lighthouse A11y = 100

- [ ] **S5.1.3** Landing Builder UI @started: — @done: —
  - Sidebar com blocos disponíveis (drag-and-drop para canvas)
  - Canvas com preview WYSIWYG
  - Config panel para bloco selecionado (props editor)
  - Reordenação de blocos (drag-and-drop)
  - Undo/redo
  - Preview mobile/desktop toggle
  - **Aceite:** Builder funcional, blocos adicionados/removidos/reordenados, config atualiza preview

- [ ] **S5.1.4** Publicação de LP @started: — @done: —
  - Rota: `/lp/[tenant_slug]/[page_slug]` via Next.js ISR
  - Publish/unpublish toggle
  - Custom redirect URL pós-submit
  - **Aceite:** LP publicada acessível via URL, ISR funciona

- [ ] **S5.1.5** Formulário de captura na LP @started: — @done: —
  - Campos configuráveis (nome, telefone, email, custom)
  - Normalização server-side (telefone E.164)
  - Honeypot + reCAPTCHA v3
  - Submission → cria lead + aplica tags configuradas
  - **Aceite:** Submit cria lead, spam bloqueado, normalização correta

- [ ] **S5.1.6** Tracking completo @started: — @done: —
  - UTM params capturados e salvos em `landing_submissions`
  - `gclid`, `fbclid`, `referrer`, UA, IP
  - Meta Pixel injection (configurável)
  - GA4 events (configurável)
  - Webhook genérico pós-submit (configurável)
  - **Aceite:** Todos os dados de tracking salvos, pixels disparados

- [ ] **S5.1.7** Analytics de LP @started: — @done: —
  - Views (server-side count, não client JS)
  - Submissions
  - Conversion rate
  - UTM breakdown
  - Gráfico de conversão ao longo do tempo
  - **Aceite:** Dashboard de LP com métricas precisas

---

## Sprint 6 — Integrações (1 semana)

> **Objetivo:** Calendly, Gather v2, n8n bidirectional.
> **Dependência:** Sprint 1-2 (leads, disparos básicos).

### S6.1 — Calendly (M7)

- [ ] **S6.1.1** OAuth v2 com Calendly @started: — @done: —
  - Flow OAuth completo
  - Token storage encriptado (Supabase Vault)
  - Token refresh automático
  - **Aceite:** Conexão funciona, tokens renovam

- [ ] **S6.1.2** Sync de event types @started: — @done: —
  - Fetch event types do usuário Calendly
  - Salvar em tabela de referência
  - **Aceite:** Event types sincronizados

- [ ] **S6.1.3** Webhook Calendly → Hub @started: — @done: —
  - Processar: `invitee.created`, `invitee.canceled`
  - `invitee.created`: cria/atualiza lead, registra evento `calendly.scheduled`
  - Idempotência por event URI
  - **Aceite:** Agendamento no Calendly → lead criado/atualizado no Hub

- [ ] **S6.1.4** Automação pós-agendamento @started: — @done: —
  - Enviar template WABA `confirmacao_agendamento` para o lead
  - Postar mensagem no grupo "Agenda" via Evolution
  - Template da mensagem configurável por tenant
  - **Aceite:** Lead recebe confirmação WhatsApp, grupo recebe notificação

- [ ] **S6.1.5** Lembretes D-1 e T-60min @started: — @done: —
  - BullMQ delayed jobs para cada lembrete
  - Template WABA para lembrete
  - Cancelamento automático se evento cancelado
  - **Aceite:** Lembretes enviados nos horários corretos, cancelamento funciona

### S6.2 — Gather v2 (M8)

- [ ] **S6.2.1** Webhook Coda Comunidade → Hub @started: — @done: —
  - `POST /api/webhooks/coda` para evento "novo membro"
  - Auth por HMAC
  - Cria/atualiza lead
  - **Aceite:** Novo membro → lead criado

- [ ] **S6.2.2** Convite Gather v2 @started: — @done: —
  - Chamada à API Gather v2 para criar convite
  - Envio do link por email (Resend) + WABA
  - **Aceite:** Novo membro recebe convite por email e WhatsApp

### S6.3 — n8n Bidirecional (M9)

- [ ] **S6.3.1** Webhook out (Hub → n8n) @started: — @done: —
  - Configuração por tenant: URL de destino + eventos assinados
  - Eventos disponíveis: `lead.created`, `lead.updated`, `lead.deleted`, `campaign.completed`, `lp.submitted`
  - Signature header (HMAC-SHA256) em cada request
  - Retry com backoff (3 tentativas)
  - **Aceite:** Eventos chegam no n8n com signature válida

- [ ] **S6.3.2** Endpoint de ingest (n8n → Hub) @started: — @done: —
  - `POST /api/v1/ingest/lead` autenticado por API key
  - API key por tenant, rotação automática a cada 90 dias
  - Zod validation no payload
  - Normalização + dedupe
  - **Aceite:** n8n consegue empurrar leads, dedupe funciona, key rotaciona

- [ ] **S6.3.3** UI de gerenciamento de integrações @started: — @done: —
  - Listagem de integrações ativas/inativas
  - Config de webhook out (URL + eventos)
  - Geração/rotação de API keys
  - Log de últimas entregas (sucesso/erro)
  - **Aceite:** Integrações gerenciáveis via UI

---

## Sprint 7 — Hardening Pré-produção (3 dias)

> **Objetivo:** Segurança validada, performance testada, observabilidade completa, runbooks prontos.
> **Dependência:** Todos os sprints anteriores.

### S7.1 — Segurança

- [ ] **S7.1.1** Pen test básico com OWASP ZAP @started: — @done: —
  - Scan automatizado em todas as rotas
  - Corrigir findings HIGH e CRITICAL
  - Documentar findings MEDIUM com plano de resolução
  - **Aceite:** Zero HIGH/CRITICAL em OWASP ZAP

- [ ] **S7.1.2** Revisão de RLS com testes de penetração @started: — @done: —
  - Testes manuais tentando acessar dados de outro tenant
  - Via API, via SQL direto, via Supabase client
  - **Aceite:** Impossível acessar dados de outro tenant por qualquer vetor

- [ ] **S7.1.3** Audit de dependências @started: — @done: —
  - `pnpm audit` limpo
  - Snyk scan
  - Renovate rodando
  - **Aceite:** Zero vulnerabilidades HIGH/CRITICAL

- [ ] **S7.1.4** Revisão de secrets @started: — @done: —
  - Scan do repositório por secrets vazados (git-secrets, trufflehog)
  - Validar que `.env` está no `.gitignore`
  - Validar que nenhum secret está em docker-compose ou código
  - **Aceite:** Zero secrets expostos

### S7.2 — Performance

- [ ] **S7.2.1** Teste de carga com k6 @started: — @done: —
  - Cenário: 10k campaign deliveries em 1h
  - Cenário: 100 concurrent users na UI
  - Cenário: 50 webhooks/segundo
  - Medir p50, p95, p99 latência
  - **Aceite:** p95 < 300ms para UI, 10k deliveries processadas sem erro

- [ ] **S7.2.2** Lighthouse audit @started: — @done: —
  - Performance ≥ 95
  - Accessibility = 100
  - Best Practices ≥ 95
  - SEO ≥ 90 (para LPs)
  - **Aceite:** Scores atingidos em todas as páginas principais

- [ ] **S7.2.3** Otimização de queries @started: — @done: —
  - `EXPLAIN ANALYZE` nas queries críticas (listagem leads, build audience, deliveries report)
  - Indexes adicionais se necessário
  - **Aceite:** Nenhuma query principal > 100ms

### S7.3 — Observabilidade

- [ ] **S7.3.1** OpenTelemetry → Grafana Cloud @started: — @done: —
  - Traces em requests HTTP, jobs BullMQ, chamadas externas
  - Métricas: request duration, queue depth, delivery rate
  - **Aceite:** Traces visíveis no Grafana, métricas em dashboard

- [ ] **S7.3.2** Status page com BetterStack @started: — @done: —
  - Monitors: web app, API health, Evolution instance, Redis
  - Status page pública em `status.hub.codacomunidade.com`
  - **Aceite:** Status page ativa, alertas configurados

- [ ] **S7.3.3** Alertas configurados @started: — @done: —
  - Alerta: error rate > 1%
  - Alerta: p95 latência > 500ms
  - Alerta: Evolution disconnected
  - Alerta: queue backlog > 1000 jobs
  - Alerta: disk usage > 80%
  - Canal: Discord webhook + email
  - **Aceite:** Alertas disparam corretamente

### S7.4 — Operacional

- [ ] **S7.4.1** Runbooks @started: — @done: —
  - Runbook: "Número WhatsApp desconectou"
  - Runbook: "Evolution API travou"
  - Runbook: "Queue backlog crescendo"
  - Runbook: "Supabase fora do ar"
  - Runbook: "Deploy rollback"
  - **Aceite:** Runbooks escritos, testados mentalmente

- [ ] **S7.4.2** Backups validados @started: — @done: —
  - Supabase PITR ativo (7 dias)
  - Dump diário para Cloudflare R2
  - Teste de restore de backup
  - **Aceite:** Backup restaurado com sucesso, dados íntegros

- [ ] **S7.4.3** Deploy pipeline @started: — @done: —
  - GitHub Actions: build → test → deploy staging → smoke test → deploy prod
  - Rollback automático se smoke test falhar
  - **Aceite:** Deploy e rollback funcionam end-to-end

---

## Contadores de Progresso

> **Atualizar estes contadores toda vez que uma task mudar de status.**

| Sprint | Total | Done | In Progress | Blocked | % |
|--------|-------|------|-------------|---------|---|
| S0 — Fundação | 26 | 0 | 0 | 0 | 0% |
| S1-2 — Core | 30 | 0 | 0 | 0 | 0% |
| S3 — WABA | 8 | 0 | 0 | 0 | 0% |
| S4 — Evolution | 8 | 0 | 0 | 0 | 0% |
| S5 — Landing Pages | 7 | 0 | 0 | 0 | 0% |
| S6 — Integrações | 8 | 0 | 0 | 0 | 0% |
| S7 — Hardening | 12 | 0 | 0 | 0 | 0% |
| **TOTAL** | **99** | **0** | **0** | **0** | **0%** |

---

## Backlog Emergente

> Tasks descobertas durante a execução que não estavam no plano original.
> Agentes: adicionem aqui qualquer trabalho não planejado que surgir.

| ID | Descrição | Prioridade | Sprint sugerido | Status |
|----|-----------|-----------|-----------------|--------|
| — | — | — | — | — |

---

## Changelog

> Todo agente deve registrar mudanças significativas aqui.

| Data | Agente | Mudança |
|------|--------|---------|
| 2026-04-17 | hm-init | Criação inicial do TASKS.md com 99 tasks decompostas dos Sprints 0-7 |
