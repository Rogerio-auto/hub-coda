# TASKS — Hub (Coda Comunidade)

> Fonte de verdade de execução do projeto.
> Este arquivo foi revalidado contra o código do repositório e contra o PRD em `docs/PRD.md` em `2026-04-28`.

---

## Como usar

1. Antes de começar qualquer item, leia este arquivo inteiro.
2. Ao iniciar uma task, mude `[ ]` para `[→]` e adicione `@started: YYYY-MM-DD`.
3. Ao concluir uma task, mude `[→]` para `[x]` e adicione `@done: YYYY-MM-DD`.
4. Se houver bloqueio, use `[!]` com `@blocked:` e o motivo.
5. Não marque uma task como concluída sem teste correspondente.
6. Se uma task gerar subtrabalho não previsto, adicione abaixo do item pai.
7. Se descobrir divergência entre PRD, arquitetura e código, registre na seção `Backlog Emergente`.

### Legenda

| Símbolo | Significado |
|---|---|
| `[ ]` | Não iniciada |
| `[→]` | Em progresso |
| `[x]` | Concluída |
| `[!]` | Bloqueada |
| `[~]` | Cancelada |

---

## Snapshot Revalidado — 2026-04-28

### Implementado no repositório

- [x] Monorepo Turborepo, pnpm workspaces, TypeScript strict, Biome e Vitest workspace.
- [x] Base de banco com Drizzle, schemas principais, migration inicial, seed e policies RLS.
- [x] Infra local com Docker Compose, Dockerfiles multi-stage e CI base.
- [x] Base de segurança no web: headers, CORS, request id e rate limit.
- [x] Base de design system: tokens, tema e primitivos UI.
- [x] Logger estruturado, normalizador de telefone e health check.

### Parcial / scaffold

- [ ] `apps/web/lib/trpc/` existe, mas está vazio.
- [ ] `apps/web/lib/supabase/` existe, mas a integração de auth não está fechada.
- [ ] `apps/web/app/api/webhooks/` existe, mas está vazio.
- [ ] `apps/web/app/api/v1/` existe, mas está vazio.
- [ ] `apps/workers/src/processors/` existe, mas está vazio.
- [ ] `packages/shared/src/clients/` existe, mas está vazio.
- [ ] `packages/ui/src/components/command-palette/` existe, mas está vazio.
- [ ] `packages/ui/src/components/data-table/` existe, mas está vazio.

### Ausente

- [ ] Auth funcional com Supabase Auth, RBAC e tenant cookie assinado.
- [ ] tRPC e camada de API do produto.
- [ ] Shell da aplicação, dashboard e navegação real.
- [ ] CRUD de leads, tags, segmentos, import/export e merge.
- [ ] Webhooks e integrações externas.
- [ ] Workers BullMQ reais e filas operacionais.
- [ ] Módulos de campanhas WABA e grupos.
- [ ] Landing builder, publicação e analytics.
- [ ] Observabilidade avançada, Sentry, OpenTelemetry, BetterStack.
- [ ] Storybook, regressão visual, E2E, QA e hardening pré-go-live.
- [ ] IaC com Terraform e CD de produção.

### Risco de planejamento

- [!] O backlog anterior marcava itens como concluídos sem evidência no código. A partir deste arquivo, o status deve refletir apenas o que estiver verificável no repositório e nos testes.

---

## Princípios Invioláveis

- TypeScript strict, zero `any`, zero `@ts-ignore`, zero escape hatch sem justificativa técnica.
- Zod em toda boundary: UI form, route handler, webhook, worker, client externo.
- Toda feature multi-tenant precisa de enforcement em código e de proteção por RLS.
- Toda mutação sensível precisa escrever em `audit_log`.
- Toda integração externa precisa de autenticação, idempotência, retry/backoff e observabilidade.
- Nenhuma task é concluída sem teste no nível correto.
- Nenhuma interface é concluída sem revisão de acessibilidade, loading state, empty state e erro.
- Nenhum deploy é concluído sem checklist de segurança, migração e rollback.

---

## Critérios Globais de Pronto

Uma task só pode virar `[x]` se atender, quando aplicável:

- Teste unitário da lógica de domínio.
- Teste de integração da boundary.
- Teste de isolamento multi-tenant quando tocar dados.
- Logs com `tenant_id`, `request_id`, `user_id` ou equivalente.
- Telemetria mínima: erro observável, estado auditável, métrica ou evento relevante.
- Documentação atualizada em `docs/` ou no próprio `README` operacional.
- Sem regressão em `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

---

## Fase 0 — Revalidação da Base

> Objetivo: fechar as lacunas entre o que a fundação prometeu e o que realmente existe no código.

### F0.1 — Higiene de fundação

- [x] **F0.1.1** Revalidar todos os itens marcados como concluídos no backlog antigo @started: 2026-04-28 @done: 2026-04-28
  - Conferir especialmente Storybook, testes de RLS, migration runner no boot e critérios de aceite realmente executáveis.
  - Corrigir documentação onde o status histórico divergir do código.
  - **Aceite:** backlog, docs e código descrevem a mesma realidade.

- [x] **F0.1.2** Fechar cobertura mínima real dos packages de base @started: 2026-04-28 @done: 2026-04-28
  - `packages/shared`: cobertura de 100% nos utilitários críticos.
  - `packages/db`: testes de schema, migrate e seed.
  - **Aceite:** `pnpm test --coverage` passa com thresholds reais e úteis.

- [x] **F0.1.3** Adicionar testes automatizados para policies RLS @started: 2026-04-28 @done: 2026-04-28
  - Casos de leitura autorizada, escrita autorizada e vazamento cross-tenant negado.
  - Cobrir `audit_log` append-only e tabelas sensíveis.
  - **Aceite:** suíte falha ao remover isolamento.

- [x] **F0.1.4** Criar docs operacionais mínimas de ambiente @started: 2026-04-28 @done: 2026-04-28
  - Quais env vars são obrigatórias, opcionais e de produção.
  - Como rodar banco local, migrate, seed, workers e web.
  - **Aceite:** um novo dev consegue subir ambiente sem leitura implícita do código.

### F0.2 — Base de UI e DX ainda faltante

- [x] **F0.2.1** Configurar Storybook no `packages/ui` @started: 2026-04-28 @done: 2026-04-28
  - Dark/light toggle.
  - Tokens globais carregados corretamente.
  - Histórias para todos os primitivos.
  - **Aceite:** `pnpm storybook` sobe e renderiza os componentes base.

- [x] **F0.2.2** Adicionar visual regression para o design system @started: 2026-04-28 @done: 2026-04-28
  - Chromatic ou fluxo equivalente no CI.
  - Baseline de estados default, hover, focus, disabled e error.
  - **Aceite:** PR com regressão visual falha.

- [x] **F0.2.3** Completar a especificação dos componentes complexos em `DESIGN_SYSTEM.md` @started: 2026-04-28 @done: 2026-04-28
  - `DataTable`, `CommandPalette`, `AudienceBuilder`, `MessageComposer`, `LandingBuilder`.
  - Estados, variações, comportamentos e acessibilidade.
  - **Aceite:** spec suficiente para implementação sem ambiguidade.

---

## Fase 1 — Auth, Tenancy e Plataforma de API

> Objetivo: tornar a aplicação navegável e segura, com autenticação, tenant ativo e uma API type-safe.

### F1.1 — Supabase Auth

- [x] **F1.1.1** Implementar clients Supabase SSR/browser em `apps/web/lib/supabase` @started: 2026-04-30 @done: 2026-04-30
  - Helpers para server components, route handlers e client components.
  - Refresh de sessão seguro.
  - **Aceite:** sessão disponível em SSR e client sem duplicação de setup.

- [x] **F1.1.2** Implementar middleware de auth para `/app/*` @started: 2026-04-30 @done: 2026-04-30
  - Redirecionar usuário não autenticado.
  - Preservar request id e headers existentes.
  - **Aceite:** rotas privadas não são acessíveis sem sessão válida.

- [x] **F1.1.3** Construir fluxo de login por magic link @started: 2026-04-30 @done: 2026-04-30
  - Página em `apps/web/app/(auth)`.
  - Feedback de loading, sucesso e erro.
  - **Aceite:** usuário recebe link e conclui login com callback funcional.

- [ ] **F1.1.4** Implementar TOTP 2FA para `owner` e `admin` @started: — @done: —
  - Setup, challenge e enforcement pós-login.
  - Recovery codes.
  - **Aceite:** role administrativa sem 2FA não acessa áreas protegidas.

### F1.2 — Multi-tenancy e RBAC

- [x] **F1.2.1** Implementar cookie `__tenant` assinado @started: 2026-04-30 @done: 2026-04-30
  - Resolução do tenant ativo via membership.
  - Assinatura, expiração e rotação.
  - **Aceite:** tenant ativo persiste com integridade validada.

- [x] **F1.2.2** Construir tenant switcher @started: 2026-04-30 @done: 2026-04-30
  - Listar apenas tenants do usuário.
  - Atualizar contexto da UI e requests subsequentes.
  - **Aceite:** trocar tenant altera corretamente leitura e mutações.

- [x] **F1.2.3** Criar camada de autorização por role @started: 2026-04-30 @done: 2026-04-30
  - Helpers server-side e middleware de procedure.
  - Regras para `owner`, `admin`, `operator`, `viewer`.
  - **Aceite:** ações bloqueadas por role retornam erro consistente e auditável.

- [ ] **F1.2.4** Implementar fluxo de convites e memberships @started: — @done: —
  - Emissão de convite, aceitação e expiração.
  - JWT curto e trilha em audit log.
  - **Aceite:** novo usuário entra no tenant por convite válido.

### F1.3 — tRPC / API layer

- [x] **F1.3.1** Inicializar tRPC server/client @started: 2026-04-30 @done: 2026-04-30
  - Context com sessão, tenant ativo, request id e logger.
  - Base para public, protected e role-protected procedures.
  - **Aceite:** primeira procedure executa com tipos inferidos ponta a ponta.

- [x] **F1.3.2** Criar camada shared de erros de domínio @started: 2026-04-30 @done: 2026-04-30
  - Erros typed, serializáveis e com semântica consistente.
  - Mapeamento para UI e logs.
  - **Aceite:** UI recebe erros previsíveis por código, não por texto solto.

- [x] **F1.3.3** Definir convenções de routers por domínio @started: 2026-04-30 @done: 2026-04-30
  - `auth`, `me`, `leads`, `tags`, `segments`, `campaigns`, `integrations`, `audit`.
  - **Aceite:** estrutura padronizada e escalável.

---

## Fase 2 — Shell da Aplicação e UX Base

> Objetivo: criar a casca de produto que vai sustentar todos os módulos.

### F2.1 — Navegação e layout

- [x] **F2.1.1** Implementar AppShell em `apps/web/app/(app)` @started: 2026-04-30 @done: 2026-04-30
  - Sidebar, topbar, breadcrumb, área de conteúdo e ações contextuais.
  - Suporte mobile e desktop.
  - **Aceite:** todas as telas privadas reutilizam o shell.

- [x] **F2.1.2** Criar sistema de navegação por feature @started: 2026-04-30 @done: 2026-04-30
  - Dashboard, Leads, Tags, Segmentos, Campanhas, Landing Pages, Integrações, Configurações.
  - Controle de visibilidade por role.
  - **Aceite:** navegação reflete permissões do usuário.

### F2.2 — Componentes complexos

- [ ] **F2.2.1** Implementar `CommandPalette` @started: — @done: —
  - Busca global de ações, entidades e páginas.
  - Atalho `Ctrl/Cmd + K`.
  - **Aceite:** abre globalmente e executa navegação/ações rápidas.

- [ ] **F2.2.2** Implementar `DataTable` @started: — @done: —
  - Virtualização, sort, filtros inline, seleção em lote, coluna fixa opcional.
  - A11y completa.
  - **Aceite:** suporta listas grandes sem degradar UX.

- [ ] **F2.2.3** Implementar biblioteca de estados de tela @started: — @done: —
  - Empty state, loading state, skeleton, erro recuperável, erro fatal.
  - **Aceite:** nenhum fluxo importante fica sem estado de carregamento e vazio.

- [ ] **F2.2.4** Implementar sistema de feedback global @started: — @done: —
  - Toasts, banners, confirm dialogs e feedback otimista.
  - **Aceite:** mutações críticas comunicam resultado sem ambiguidade.

---

## Fase 3 — Leads, Tags e Segmentação

> Objetivo: entregar o núcleo do produto.

### F3.1 — CRUD de leads

- [ ] **F3.1.1** Implementar router `leads.list` @started: — @done: —
  - Paginação, filtros, ordenação e busca textual.
  - Enforcement de tenant e soft delete.
  - **Aceite:** listagem serve DataTable de produção.

- [ ] **F3.1.2** Implementar `leads.getById` e timeline @started: — @done: —
  - Leitura do lead, tags, eventos e consentimento.
  - **Aceite:** página de detalhe renderiza dados completos e isolados por tenant.

- [ ] **F3.1.3** Implementar `leads.create` com normalização de telefone @started: — @done: —
  - Zod input, dedupe por email/phone e base legal.
  - Registro em `lead_events` e `audit_log`.
  - **Aceite:** lead nasce consistente, deduplicado e auditado.

- [ ] **F3.1.4** Implementar `leads.update` @started: — @done: —
  - Atualização parcial tipada.
  - Audit log de diff.
  - **Aceite:** alterações sensíveis são auditáveis.

- [ ] **F3.1.5** Implementar `leads.delete` via soft delete @started: — @done: —
  - Bloqueios e warnings adequados.
  - **Aceite:** lead some da UI mas permanece consistente para trilha histórica.

### F3.2 — UI de leads

- [ ] **F3.2.1** Construir página de listagem de leads @started: — @done: —
  - DataTable, filtros, busca, ações em lote.
  - **Aceite:** operação diária de leads acontece sem sair da tela.

- [ ] **F3.2.2** Construir página de detalhe do lead @started: — @done: —
  - Timeline, tags, campos customizados, eventos e consentimento.
  - **Aceite:** operador entende o histórico completo do lead.

- [ ] **F3.2.3** Implementar create/edit em sheet lateral @started: — @done: —
  - Reuso de schema e feedback inline.
  - **Aceite:** lead pode ser criado/editado sem navegação completa.

### F3.3 — Tags e segmentos

- [ ] **F3.3.1** Implementar CRUD de tags @started: — @done: —
  - Tags manuais e de sistema.
  - **Aceite:** tags podem ser criadas, listadas, editadas e atribuídas.

- [ ] **F3.3.2** Implementar atribuição de tags em lote @started: — @done: —
  - Ações em lote na tabela de leads.
  - **Aceite:** operador consegue segmentar em massa.

- [ ] **F3.3.3** Implementar `AudienceBuilder` @started: — @done: —
  - Include tags, exclude tags, filtros por origem, base legal, datas e campos customizados.
  - Preview de count em tempo real.
  - **Aceite:** query salva e reproduz resultado consistente.

- [ ] **F3.3.4** Persistir segmentos salvos @started: — @done: —
  - CRUD de segmentos reutilizáveis.
  - **Aceite:** campanha reutiliza segmento salvo sem duplicar lógica.

### F3.4 — Import, export e merge

- [ ] **F3.4.1** Implementar import CSV com preview @started: — @done: —
  - Upload, parsing, mapeamento de colunas e validação pré-import.
  - **Aceite:** usuário vê erros antes de gravar no banco.

- [ ] **F3.4.2** Implementar pipeline de import em background @started: — @done: —
  - Job assíncrono, relatório de sucesso/erro e idempotência.
  - **Aceite:** imports grandes não bloqueiam request path.

- [ ] **F3.4.3** Implementar export CSV/JSON com regras LGPD @started: — @done: —
  - Export respeita consent e perfil autorizador.
  - **Aceite:** export gera arquivo auditado e seguro.

- [ ] **F3.4.4** Implementar merge manual de duplicatas @started: — @done: —
  - Escolha de registro principal, reconciliação de campos e eventos.
  - **Aceite:** duplicatas podem ser consolidadas sem perda de histórico.

---

## Fase 4 — Campanhas WABA

> Objetivo: viabilizar o canal oficial.

### F4.1 — Integração Meta WABA

- [ ] **F4.1.1** Criar client tipado da Meta em `packages/shared/src/clients` @started: — @done: —
  - Auth, retry, timeouts, parsing e erros.
  - **Aceite:** client encapsula API externa sem `fetch` solto.

- [ ] **F4.1.2** Sincronizar templates aprovados @started: — @done: —
  - Job manual e agendado.
  - Persistência em `waba_templates`.
  - **Aceite:** catálogo local espelha templates válidos.

- [ ] **F4.1.3** Implementar webhook Meta com HMAC e idempotência @started: — @done: —
  - Status updates, delivery, read, reply.
  - **Aceite:** eventos atualizam `campaign_deliveries` sem duplicação.

### F4.2 — Produto de campanha WABA

- [ ] **F4.2.1** Implementar `MessageComposer` para templates @started: — @done: —
  - Variáveis, preview e validação contra schema do template.
  - **Aceite:** não é possível montar envio inválido.

- [ ] **F4.2.2** Implementar CRUD de campanha WABA @started: — @done: —
  - Draft, scheduled, running, completed, failed, canceled.
  - **Aceite:** operador cria e agenda campanha sem SQL manual.

- [ ] **F4.2.3** Implementar build de audiência deduplicada @started: — @done: —
  - Regra de `1 lead = 1 delivery por campanha`.
  - **Aceite:** constraint e código protegem duplicidade.

- [ ] **F4.2.4** Implementar processor `waba.send` @started: — @done: —
  - Retry exponencial, throttle, observabilidade e audit log.
  - **Aceite:** campanha roda de ponta a ponta por fila.

- [ ] **F4.2.5** Construir dashboard de campanha WABA @started: — @done: —
  - Sent, delivered, read, replied, failed em tempo real.
  - **Aceite:** operador enxerga evolução sem refresh manual.

---

## Fase 5 — Grupos / Evolution API

> Objetivo: capturar e disparar pelo canal não-oficial com disciplina operacional.

### F5.1 — Integração Evolution

- [ ] **F5.1.1** Criar client tipado da Evolution API @started: — @done: —
  - Sessão, grupos, envio e status.
  - **Aceite:** chamadas externas ficam centralizadas e testáveis.

- [ ] **F5.1.2** Implementar webhook Evolution com HMAC e idempotência @started: — @done: —
  - Eventos de grupo, conexão e mensagem.
  - **Aceite:** novos participantes geram jobs de ingestão.

- [ ] **F5.1.3** Implementar sync de grupos monitorados @started: — @done: —
  - Catálogo de grupos por tenant.
  - **Aceite:** UI lista grupos reais da instância.

### F5.2 — Produto de campanhas em grupo

- [ ] **F5.2.1** Implementar CRUD de grupos monitorados @started: — @done: —
  - Auto-tag opcional.
  - **Aceite:** grupo pode ser configurado como fonte de ingestão.

- [ ] **F5.2.2** Implementar campanha de grupo com throttle + jitter @started: — @done: —
  - Rate control por tenant e saúde da sessão.
  - **Aceite:** campanha pausa se conexão cair.

- [ ] **F5.2.3** Implementar processor `group.send` @started: — @done: —
  - Retry, pause/resume e métricas.
  - **Aceite:** envios para grupo não ficam no request path.

- [ ] **F5.2.4** Implementar ingestão de leads vindos de grupo @started: — @done: —
  - Normalização, dedupe, tag e evento `group.joined`.
  - **Aceite:** entrada em grupo gera lead ou atualiza lead existente.

---

## Fase 6 — Landing Pages

> Objetivo: capturar leads com páginas próprias premium e tracking completo.

### F6.1 — Builder e renderização

- [ ] **F6.1.1** Definir schema curado de blocos de LP @started: — @done: —
  - Hero, form, testimonials, faq, cta, timer.
  - **Aceite:** schema é versionado e validável por Zod.

- [ ] **F6.1.2** Implementar `LandingBuilder` @started: — @done: —
  - Biblioteca de blocos, edição inline e preview.
  - **Aceite:** operador monta landing sem tocar código.

- [ ] **F6.1.3** Implementar renderização pública ISR em `/lp/...` @started: — @done: —
  - Multi-tenant, SEO e performance.
  - **Aceite:** páginas publicadas renderizam fora da área autenticada.

### F6.2 — Captação e tracking

- [ ] **F6.2.1** Implementar formulário server-side com proteção anti-spam @started: — @done: —
  - Honeypot, reCAPTCHA v3 e validação Zod.
  - **Aceite:** spam básico é bloqueado sem degradar UX.

- [ ] **F6.2.2** Persistir submissões com UTM, IP, UA e referrer @started: — @done: —
  - Linkar lead existente ou criar novo.
  - **Aceite:** cada submissão deixa trilha completa para marketing.

- [ ] **F6.2.3** Integrar Pixel/GA4/webhook pós-submit @started: — @done: —
  - Configuração por página.
  - **Aceite:** eventos de conversão disparam conforme configuração.

---

## Fase 7 — Integrações de Agenda, Comunidade e n8n

> Objetivo: conectar o Hub ao ecossistema operacional da comunidade.

### F7.1 — Calendly

- [ ] **F7.1.1** Criar client tipado do Calendly @started: — @done: —
  - OAuth v2, fetch de event types e webhooks.
  - **Aceite:** integração funciona sem chamadas ad hoc.

- [ ] **F7.1.2** Implementar instalação OAuth por tenant @started: — @done: —
  - Armazenar credencial encriptada.
  - **Aceite:** tenant conecta e desconecta Calendly com segurança.

- [ ] **F7.1.3** Implementar webhook `calendly.scheduled` @started: — @done: —
  - Criar/atualizar lead, registrar evento, disparar jobs derivados.
  - **Aceite:** agendamento entra no Hub uma única vez.

- [ ] **F7.1.4** Agendar lembretes D-1 e T-60min @started: — @done: —
  - Fila, retry e métricas.
  - **Aceite:** lembretes são disparados pelo canal configurado.

### F7.2 — Gather v2 e Coda

- [ ] **F7.2.1** Criar client tipado do Gather v2 @started: — @done: —
  - Convites e estados.
  - **Aceite:** API encapsulada e testada.

- [ ] **F7.2.2** Implementar webhook de novo membro da comunidade @started: — @done: —
  - Validar assinatura, idempotência e tenant mapping.
  - **Aceite:** novo membro gera pipeline de onboarding.

- [ ] **F7.2.3** Implementar fluxo de convite Gather + e-mail + WABA @started: — @done: —
  - Encadeamento via fila.
  - **Aceite:** onboarding roda automaticamente a partir do evento recebido.

### F7.3 — n8n bidirecional

- [ ] **F7.3.1** Implementar API key por tenant com rotação automática @started: — @done: —
  - Janela padrão de 90 dias.
  - **Aceite:** chaves podem ser emitidas, rotacionadas e revogadas.

- [ ] **F7.3.2** Implementar endpoint `POST /api/v1/ingest/lead` @started: — @done: —
  - Auth por API key, validação Zod e idempotência.
  - **Aceite:** n8n consegue empurrar leads legados com segurança.

- [ ] **F7.3.3** Implementar webhook out configurável do Hub para n8n @started: — @done: —
  - Assinatura, retry e DLQ.
  - **Aceite:** eventos do Hub são entregues com confiabilidade.

---

## Fase 8 — Workers, Filas e Processamento Assíncrono

> Objetivo: mover todo I/O externo e trabalho pesado para jobs resilientes.

- [ ] **F8.1** Implementar infra BullMQ base em `apps/workers` @started: — @done: —
  - Boot do NestJS, factories, workers registry, health e shutdown.
  - **Aceite:** workers sobem com filas registradas e sem placeholders.

- [ ] **F8.2** Implementar processors planejados em `apps/workers/src/processors` @started: — @done: —
  - `lead.ingest`, `waba.send`, `group.send`, `waba.sync-templates`, `webhook.out`, `calendly.sync`.
  - **Aceite:** cada processor possui testes de sucesso, retry e erro irrecuperável.

- [ ] **F8.3** Implementar políticas de retry, backoff e DLQ @started: — @done: —
  - Por tipo de job.
  - **Aceite:** jobs falhos são rastreáveis e não entram em loop infinito.

- [ ] **F8.4** Implementar throttling configurável por tenant @started: — @done: —
  - WABA e grupos.
  - **Aceite:** throughput respeita config operacional e saúde do canal.

- [ ] **F8.5** Implementar telemetria dos workers @started: — @done: —
  - Tempo de execução, taxa de falha, fila acumulada, retries.
  - **Aceite:** operações conseguem diagnosticar gargalos por fila.

---

## Fase 9 — Observabilidade, Auditoria e LGPD

> Objetivo: tornar o sistema operável, auditável e em conformidade.

### F9.1 — Observabilidade

- [ ] **F9.1.1** Integrar Sentry em web e workers @started: — @done: —
  - Source maps, user context, tenant context e filtros de ruído.
  - **Aceite:** erro relevante aparece com contexto suficiente para ação.

- [ ] **F9.1.2** Integrar OpenTelemetry @started: — @done: —
  - Tracing request → API → DB → queue → worker.
  - **Aceite:** jornada ponta a ponta é rastreável.

- [ ] **F9.1.3** Integrar BetterStack / status page @started: — @done: —
  - Monitores externos, uptime e incidentes.
  - **Aceite:** serviço expõe estado operacional fora do app.

### F9.2 — Auditoria e compliance

- [ ] **F9.2.1** Centralizar escrita em `audit_log` @started: — @done: —
  - Helpers por domínio e testes.
  - **Aceite:** mutação sensível não depende de chamada manual solta.

- [ ] **F9.2.2** Construir tela de auditoria interna @started: — @done: —
  - Filtro por ator, recurso, ação e período.
  - **Aceite:** operador autorizado consegue investigar mudanças.

- [ ] **F9.2.3** Implementar endpoint LGPD de portabilidade @started: — @done: —
  - Export do titular com trilha auditada.
  - **Aceite:** dado exportado é completo e seguro.

- [ ] **F9.2.4** Implementar endpoint LGPD de exclusão @started: — @done: —
  - Fluxo seguro, auditado e reversível apenas quando exigido por política.
  - **Aceite:** exclusão segue regra legal e preserva trilha mínima necessária.

---

## Fase 10 — QA, Segurança e Performance

> Objetivo: sair de “funciona” para “pode operar em produção”.

### F10.1 — Testes automatizados

- [ ] **F10.1.1** Criar estratégia de testes por camada @started: — @done: —
  - Unit, integration, contract, e2e e visual.
  - **Aceite:** cada domínio sabe o nível mínimo obrigatório de teste.

- [ ] **F10.1.2** Implementar E2E para fluxos críticos @started: — @done: —
  - Login, troca de tenant, CRUD lead, campanha, landing submit, webhook ingest.
  - **Aceite:** fluxo crítico falha em CI ao quebrar comportamento.

- [ ] **F10.1.3** Implementar contract tests para clients externos @started: — @done: —
  - Meta, Evolution, Calendly, Gather.
  - **Aceite:** mudança de payload externo é detectada cedo.

### F10.2 — Segurança ofensiva e hardening

- [ ] **F10.2.1** Rodar auditoria OWASP ZAP nas rotas públicas e autenticadas @started: — @done: —
  - Corrigir findings reais.
  - **Aceite:** relatório sem falhas críticas/altas abertas.

- [ ] **F10.2.2** Testar brute force, auth bypass, CORS e rate limit @started: — @done: —
  - Casos positivos e negativos.
  - **Aceite:** controles de acesso e abusos básicos resistem aos testes.

- [ ] **F10.2.3** Revisar secrets, cookies e webhooks @started: — @done: —
  - HMAC, timestamp, rotação, storage seguro.
  - **Aceite:** checklist de segurança passa sem blockers.

### F10.3 — Performance e confiabilidade

- [ ] **F10.3.1** Definir budgets de performance do app @started: — @done: —
  - Lighthouse, bundle, p95 e tempo de interação.
  - **Aceite:** budgets entram no CI ou em rotina de validação.

- [ ] **F10.3.2** Executar testes de carga dos fluxos críticos @started: — @done: —
  - API, fila e disparos.
  - **Aceite:** gargalos e limites operacionais ficam documentados.

- [ ] **F10.3.3** Executar teste de volume para deliveries @started: — @done: —
  - Meta alvo do PRD: 10k deliveries em 1h no hardening.
  - **Aceite:** relatório de throughput, falhas e plano de mitigação.

---

## Fase 11 — Infra, Deploy e Operação

> Objetivo: padronizar deploy, rollback e operação contínua.

### F11.1 — IaC

- [ ] **F11.1.1** Criar módulo Terraform para base cloud @started: — @done: —
  - Cloudflare, Fly.io, buckets/backups e recursos passíveis de automação.
  - **Aceite:** infra principal deixa de depender de setup manual difuso.

- [ ] **F11.1.2** Definir estratégia de recursos Supabase no fluxo operacional @started: — @done: —
  - O que fica documentado, manual ou automatizado.
  - **Aceite:** existe plano explícito de provisionamento e recuperação.

### F11.2 — CI/CD e operação

- [ ] **F11.2.1** Implementar pipeline de deploy por ambiente @started: — @done: —
  - Preview, staging e produção, com gates.
  - **Aceite:** deploy não depende de comando manual invisível.

- [ ] **F11.2.2** Implementar runbooks operacionais @started: — @done: —
  - Falha de webhook, fila travada, número desconectado, rollback de migration, incidente de auth.
  - **Aceite:** operação consegue responder a incidente sem tribal knowledge.

- [ ] **F11.2.3** Implementar rotina de backup e restore validada @started: — @done: —
  - Banco, storage e configurações críticas.
  - **Aceite:** restore é testado e documentado.

---

## Trilhas Transversais Obrigatórias

### T1 — Design e UX

- [ ] Revisar cada tela contra `DESIGN_SYSTEM.md` antes de fechar a feature.
- [ ] Garantir foco visível, navegação por teclado e contraste AA.
- [ ] Garantir loading, empty, success e error state em todo fluxo principal.
- [ ] Garantir responsividade real em mobile e desktop.

### T2 — Código e arquitetura

- [ ] Extrair lógica de domínio de componentes quando a regra crescer.
- [ ] Evitar `fetch` direto para integrações; usar clients tipados compartilhados.
- [ ] Evitar duplicação de validação entre UI, route e worker; centralizar schemas.
- [ ] Garantir boundaries entre web, workers, db e shared.

### T3 — Testes e QA

- [ ] Toda procedure nova nasce com teste unitário e de integração.
- [ ] Todo webhook nasce com teste de assinatura, payload válido, payload inválido e idempotência.
- [ ] Todo worker nasce com teste de sucesso, retry e irrecoverable error.
- [ ] Toda tela crítica nasce com happy path, empty, loading e erro.

### T4 — Segurança

- [ ] Toda rota pública tem rate limit adequado.
- [ ] Todo webhook valida HMAC + timestamp + idempotência.
- [ ] Todo segredo fica fora do código e fora do client bundle.
- [ ] Toda ação sensível gera `audit_log`.

---

## Ordem Recomendada de Execução

1. Fase 0 inteira.
2. Fase 1 inteira.
3. Fase 2.1 + F2.2.1 + F2.2.2.
4. Fase 3 inteira.
5. Fases 4 e 8 em paralelo controlado.
6. Fase 5.
7. Fase 6.
8. Fase 7.
9. Fase 9.
10. Fases 10 e 11 antes de go-live.

---

## Critérios de Go-Live

- [ ] Auth, tenant isolation e RBAC testados.
- [ ] CRUD de leads, tags e segmentos em produção.
- [ ] Pelo menos um canal de disparo operacional ponta a ponta.
- [ ] Landing pages publicáveis com tracking e anti-spam.
- [ ] Webhooks críticos autenticados e idempotentes.
- [ ] Workers, retries, DLQ e observabilidade funcionando.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` limpos em CI.
- [ ] Sem vulnerabilidades HIGH/CRITICAL abertas.
- [ ] Runbooks, backup e rollback documentados.

---

## Backlog Emergente

- [ ] Validar se o PRD deve manter accent default azul elétrico ou se o design system consolidado em âmbar/lima será a direção final do produto.
- [ ] Decidir escopo exato de Terraform para Supabase, já que parte do provisionamento pode permanecer fora de IaC no V1.
- [ ] Definir ferramenta oficial de E2E e visual regression para o monorepo.
- [ ] Formalizar política de rotação e revogação de API keys por tenant.

---

## Changelog

- `2026-04-30` — F2.1.2 concluída com navegação por feature (Dashboard, Leads, Tags, Segmentos, Campanhas, Landing Pages, Integrações, Configurações), visibilidade por role e rotas iniciais de módulo para evolução incremental.
- `2026-04-30` — F2.1.1 concluída com AppShell em `/app` (sidebar responsiva, topbar, breadcrumb dinâmico, ações contextuais, switch de tenant e sessão), aplicando layout compartilhado para todas as telas privadas.
- `2026-04-30` — F1.3.3 concluída com convenções de routers tRPC por domínio (auth, me, leads, tags, segments, campaigns, integrations, audit), composição padronizada no `appRouter` e teste garantindo presença dos domínios obrigatórios.
- `2026-04-30` — F1.3.2 concluída com camada shared de erros de domínio (`DomainError`) em `@hub/shared`, serialização tipada por código, mapeamento consistente para tRPC (`toTrpcError`) e padronização de erros previsíveis para UI/logs em vez de texto solto.
- `2026-04-30` — F1.3.1 concluída com bootstrap tRPC (router principal, context com sessão/tenant/request_id/logger, procedures public/protected/role-protected, handler HTTP em `/api/trpc`, provider React Query + tRPC no app layout e primeira procedure `system.ping` executada com caller tipado em `/app/trpc`.
- `2026-04-30` — F1.2.3 concluída com camada RBAC server-side (`hasRequiredRole`, `requireRoleForMembership`, `requireRoleForUser`), adapter de middleware de procedure para rotas type-safe futuras e proteção de área administrativa (`/app/admin`) com erro consistente (`authz_forbidden`) e logging estruturado auditável.
- `2026-04-30` — F1.2.2 concluída com tenant switcher em `/app`, action server-side para troca segura de tenant e atualização do cookie assinado apenas para memberships válidos do usuário autenticado.
- `2026-04-30` — F1.2.1 concluída com cookie `__tenant` assinado (HMAC), verificação de integridade no middleware, resolução de tenant ativo por membership no callback de auth e testes unitários do fluxo de assinatura/validação.
- `2026-04-30` — Fase 1 (slice inicial) entregue com clients Supabase (`browser/server/route/middleware`), proteção de `/app/*` no middleware, fluxo de magic link com callback e primeira área autenticada em `/app`.
- `2026-04-28` — Fase 0 concluída com cobertura executável do `@hub/db`, suíte automatizada para contracts RLS, docs operacionais e workflow de regressão visual em PR.
- `2026-04-28` — backlog reconstruído a partir de auditoria do repositório e comparação com `docs/PRD.md`; estados históricos não verificáveis foram removidos do planejamento futuro.
