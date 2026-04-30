# PRD — **Hub** (Codinome de trabalho)
### Sistema Centralizado de Leads, Disparos e Integrações da Comunidade

**Owner:** Rogério Viana (CTO)
**Modo de execução:** **Híbrido** (Hardcode + n8n)
**Ownership:** **Pessoal** (uso interno da comunidade, com arquitetura multi-tenant)
**Data:** 2026-04-18
**Versão:** 1.0 — Production-ready spec
**Status:** Aprovado para implementação

---

## 0. TL;DR

Plataforma multi-tenant para **centralizar leads, automatizar disparos (WABA oficial + Evolution/Z-API não-oficial), capturar via landing pages próprias, orquestrar Calendly/Gather v2 e substituir a fragmentação atual de workflows n8n**. Stack TypeScript end-to-end sobre Supabase (Postgres + Auth + Storage + Realtime), Drizzle ORM, Next.js 15 (App Router, RSC, dark-first), NestJS para workers críticos, BullMQ para filas, Evolution API self-hosted para WhatsApp não-oficial, Meta Cloud API para WABA. n8n permanece como **engine de integrações leves** via webhooks bidirecionais.

Budget infra: **R$ 500/mês**. Volume alvo: **2.000 leads/mês, 2.000+ disparos/mês, 1 número WABA + 1 número não-oficial**.

---

## 1. Princípios de Engenharia (não-negociáveis)

1. **Security-first.** Row Level Security (RLS) em toda tabela multi-tenant. Service role nunca toca frontend. Secrets em Doppler/Supabase Vault. Zero confiança em input externo.
2. **Type-safe end-to-end.** TypeScript strict, Drizzle schemas como fonte da verdade, Zod para validação de borda, tRPC ou OpenAPI gerado.
3. **Async-first.** Qualquer I/O externo (WhatsApp, Meta, Calendly, Gather) vai pra fila. Nada síncrono no request path.
4. **Idempotência obrigatória.** Todo webhook e todo job tem idempotency key.
5. **Observabilidade desde o commit 1.** OpenTelemetry, logs estruturados (pino), Sentry, BetterStack.
6. **LGPD-by-design.** Base legal por lead, consent log imutável, endpoint de portabilidade e deleção (art. 18).
7. **Dark-first, editorial, cinematográfico.** Linear/Stripe/Vercel como régua. Nada genérico.

---

## 2. Arquitetura de Alto Nível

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
│  - RLS multi-tenant │◄───────────────┤  NestJS standalone  │
│  - Realtime         │                │  em Fly.io          │
│  - Storage (mídias) │                └─────┬───────────────┘
│  - pgvector (futuro)│                      │
└─────────────────────┘                      │
                                             │
        ┌────────────────────────────────────┼──────────────────┐
        │                                    │                  │
┌───────▼──────────┐  ┌──────────────────┐  ┌──▼─────────────┐  │
│ Evolution API    │  │ Meta Cloud API   │  │ Calendly API   │  │
│ (self-hosted     │  │ (WABA oficial)   │  │ (OAuth v2)     │  │
│  em VPS Hetzner) │  │                  │  │                │  │
└──────────────────┘  └──────────────────┘  └────────────────┘  │
                                                                │
        ┌───────────────────────────────────────────────────────┘
        │
┌───────▼──────────┐  ┌──────────────────┐  ┌────────────────┐
│ Gather v2        │  │ Coda Comunidade  │  │ n8n (self-     │
│ (API/webhook)    │  │ (API pública)    │  │ hosted VPS)    │
└──────────────────┘  └──────────────────┘  └────────────────┘
```

**Decisões de arquitetura justificadas:**

| Decisão | Razão |
|---|---|
| Supabase (não Neon + Clerk separados) | Auth + DB + Storage + Realtime + RLS nativo. Reduz superfície e custo. Migração do Postgres atual é trivial. |
| Drizzle (não Prisma) | Queries SQL explícitas, sem engine binária, sem N+1 acidental, type-safety superior, migrations versionáveis. |
| Next.js 15 App Router + Server Actions | RSC elimina 70% do JS no cliente. Server Actions + tRPC cobrem todo o CRUD sem BFF adicional. |
| NestJS só para workers | Workers são processos long-running com DI pesada — NestJS brilha aí. UI-facing fica em Next. |
| BullMQ sobre Upstash Redis | Filas com retry exponencial, DLQ, rate limiter por fila. Serverless-friendly. |
| Evolution API (não Baileys direto) | Abstrai o protocolo, tem webhook nativo, multi-instância, UI de status. Já é padrão do mercado BR. |
| Multi-tenant row-level (não schema-per-tenant) | 2k leads/mês por tenant cabe folgadamente. Schema-per-tenant complica migrations e aumenta custo. RLS resolve isolamento. |
| n8n como **consumer**, não como orquestrador principal | n8n é ótimo para integrações pontuais. Lógica de negócio crítica (dedupe, fan-out de disparos) fica no código, testável e versionada. |

---

## 3. Modelagem de Dados (Drizzle + Postgres)

Todas as tabelas têm `tenant_id`, `created_at`, `updated_at`, `deleted_at` (soft delete). RLS habilitado em todas.

### 3.1 Schema principal

```typescript name=db/schema/tenancy.ts
import { pgTable, uuid, text, timestamp, boolean, jsonb, index } from 'drizzle-orm/pg-core';

export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  planTier: text('plan_tier').notNull().default('internal'), // internal | starter | pro
  settings: jsonb('settings').$type<TenantSettings>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey(), // mirrors supabase auth.users.id
  email: text('email').notNull().unique(),
  fullName: text('full_name'),
  totpEnabled: boolean('totp_enabled').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const memberships = pgTable('memberships', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['owner', 'admin', 'operator', 'viewer'] }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  uniq: index('memberships_user_tenant_uniq').on(t.userId, t.tenantId),
}));
```

```typescript name=db/schema/leads.ts
import { pgTable, uuid, text, timestamp, jsonb, index, unique } from 'drizzle-orm/pg-core';

export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  // E.164 normalized (+5511999999999). Nullable para leads só-email.
  phoneE164: text('phone_e164'),
  email: text('email'),
  fullName: text('full_name'),
  // origem do primeiro contato: lp | group | import | manual | calendly | gather
  firstSource: text('first_source').notNull(),
  // base legal LGPD: consent | legitimate_interest | contract
  legalBasis: text('legal_basis').notNull().default('consent'),
  consentedAt: timestamp('consented_at', { withTimezone: true }),
  consentEvidence: jsonb('consent_evidence').$type<ConsentEvidence>(),
  customFields: jsonb('custom_fields').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, (t) => ({
  tenantPhoneUniq: unique('leads_tenant_phone_uniq').on(t.tenantId, t.phoneE164),
  tenantEmailUniq: unique('leads_tenant_email_uniq').on(t.tenantId, t.email),
  tenantIdx: index('leads_tenant_idx').on(t.tenantId),
  createdIdx: index('leads_created_idx').on(t.createdAt.desc()),
}));

export const tags = pgTable('tags', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  key: text('key').notNull(), // ex: group:vip, source:lp-lancamento-abril
  label: text('label').notNull(),
  color: text('color'),
  system: boolean('system').notNull().default(false), // tags criadas por integrações
}, (t) => ({
  uniq: unique().on(t.tenantId, t.key),
}));

export const leadTags = pgTable('lead_tags', {
  leadId: uuid('lead_id').notNull().references(() => leads.id, { onDelete: 'cascade' }),
  tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
  appliedAt: timestamp('applied_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  pk: index().on(t.leadId, t.tagId),
}));

// Timeline imutável — append-only
export const leadEvents = pgTable('lead_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  leadId: uuid('lead_id').notNull().references(() => leads.id, { onDelete: 'cascade' }),
  type: text('type').notNull(), // group.joined | lp.submitted | campaign.sent | calendly.scheduled | gather.invited
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  leadTimeIdx: index().on(t.leadId, t.occurredAt.desc()),
}));
```

```typescript name=db/schema/messaging.ts
import { pgTable, uuid, text, timestamp, jsonb, integer, boolean } from 'drizzle-orm/pg-core';

export const whatsappGroups = pgTable('whatsapp_groups', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  instanceId: text('instance_id').notNull(), // evolution instance
  remoteJid: text('remote_jid').notNull(), // xxxxx@g.us
  name: text('name').notNull(),
  monitored: boolean('monitored').notNull().default(false),
  autoTagId: uuid('auto_tag_id').references(() => tags.id), // tag aplicada quando lead entra
}, (t) => ({
  uniq: unique().on(t.tenantId, t.remoteJid),
}));

export const wabaTemplates = pgTable('waba_templates', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  metaTemplateId: text('meta_template_id').notNull(),
  name: text('name').notNull(),
  language: text('language').notNull(),
  category: text('category').notNull(), // MARKETING | UTILITY | AUTH
  status: text('status').notNull(), // APPROVED | PENDING | REJECTED
  bodySchema: jsonb('body_schema').$type<TemplateVariable[]>().notNull(),
  syncedAt: timestamp('synced_at', { withTimezone: true }).defaultNow().notNull(),
});

export const campaigns = pgTable('campaigns', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  createdBy: uuid('created_by').notNull(),
  name: text('name').notNull(),
  channel: text('channel', { enum: ['waba', 'group'] }).notNull(),
  // waba: template + audience query; group: text + selected groups
  payload: jsonb('payload').$type<CampaignPayload>().notNull(),
  audienceQuery: jsonb('audience_query').$type<AudienceQuery>().notNull(),
  status: text('status', { enum: ['draft', 'scheduled', 'running', 'completed', 'failed', 'canceled'] }).notNull().default('draft'),
  scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
  startedAt: timestamp('started_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  throttleRatePerMinute: integer('throttle_rate_per_minute').notNull().default(20),
  dedupeKey: text('dedupe_key').notNull(), // hash — 1 lead só recebe 1 msg desta campanha
});

export const campaignDeliveries = pgTable('campaign_deliveries', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  campaignId: uuid('campaign_id').notNull().references(() => campaigns.id, { onDelete: 'cascade' }),
  leadId: uuid('lead_id').references(() => leads.id),
  status: text('status', { enum: ['queued', 'sent', 'delivered', 'read', 'replied', 'failed'] }).notNull(),
  providerMessageId: text('provider_message_id'),
  errorCode: text('error_code'),
  errorMessage: text('error_message'),
  sentAt: timestamp('sent_at', { withTimezone: true }),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  readAt: timestamp('read_at', { withTimezone: true }),
}, (t) => ({
  campaignLeadUniq: unique().on(t.campaignId, t.leadId), // GARANTE no-duplicidade
  statusIdx: index().on(t.campaignId, t.status),
}));
```

```typescript name=db/schema/landing.ts
export const landingPages = pgTable('landing_pages', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  slug: text('slug').notNull(), // /lp/{tenant_slug}/{slug}
  title: text('title').notNull(),
  schema: jsonb('schema').$type<LPSchema>().notNull(), // blocks + fields + theme
  published: boolean('published').notNull().default(false),
  redirectUrl: text('redirect_url'),
  pixelConfig: jsonb('pixel_config').$type<PixelConfig>(),
}, (t) => ({ uniq: unique().on(t.tenantId, t.slug) }));

export const landingSubmissions = pgTable('landing_submissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  pageId: uuid('page_id').notNull().references(() => landingPages.id),
  leadId: uuid('lead_id').references(() => leads.id),
  rawPayload: jsonb('raw_payload').notNull(),
  utm: jsonb('utm').$type<UtmParams>(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
});
```

```typescript name=db/schema/integrations.ts
export const integrations = pgTable('integrations', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  provider: text('provider', { enum: ['calendly', 'gather', 'coda', 'meta_waba', 'evolution', 'n8n'] }).notNull(),
  // credenciais encriptadas via pgsodium / supabase vault
  credentialsEncrypted: text('credentials_encrypted').notNull(),
  config: jsonb('config').notNull(),
  status: text('status', { enum: ['active', 'error', 'disabled'] }).notNull().default('active'),
  lastSyncAt: timestamp('last_sync_at', { withTimezone: true }),
});

export const auditLog = pgTable('audit_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  actorUserId: uuid('actor_user_id'),
  action: text('action').notNull(), // lead.deleted, campaign.launched, etc
  resourceType: text('resource_type').notNull(),
  resourceId: text('resource_id').notNull(),
  diff: jsonb('diff'),
  ip: text('ip'),
  at: timestamp('at', { withTimezone: true }).defaultNow().notNull(),
});
```

### 3.2 Row Level Security (política padrão)

```sql name=db/policies/rls.sql
alter table leads enable row level security;

create policy "tenant_isolation_select" on leads
  for select using (
    tenant_id in (
      select tenant_id from memberships where user_id = auth.uid()
    )
  );

create policy "tenant_isolation_write" on leads
  for all using (
    tenant_id in (
      select tenant_id from memberships
      where user_id = auth.uid()
        and role in ('owner', 'admin', 'operator')
    )
  );
-- repetir para todas as tabelas multi-tenant
```

---

## 4. Contratos Críticos

### 4.1 Normalizador de telefone (E.164, BR-aware)

```typescript name=lib/phone/normalize.ts
import { parsePhoneNumberFromString, CountryCode } from 'libphonenumber-js';

export type PhoneNormalizationResult =
  | { ok: true; e164: string; countryCode: string; nationalNumber: string }
  | { ok: false; reason: 'empty' | 'invalid' | 'not_mobile' | 'ambiguous'; input: string };

export function normalizePhone(
  input: string,
  defaultCountry: CountryCode = 'BR',
): PhoneNormalizationResult {
  if (!input?.trim()) return { ok: false, reason: 'empty', input };

  // Remove tudo que não for dígito ou +
  const cleaned = input.replace(/[^\d+]/g, '');

  // Heurística BR: número sem DDI, com 10 ou 11 dígitos
  let candidate = cleaned;
  if (!candidate.startsWith('+')) {
    if (/^\d{10,11}$/.test(candidate)) candidate = `+55${candidate}`;
    else if (/^55\d{10,11}$/.test(candidate)) candidate = `+${candidate}`;
  }

  const parsed = parsePhoneNumberFromString(candidate, defaultCountry);
  if (!parsed || !parsed.isValid()) return { ok: false, reason: 'invalid', input };

  // Para BR, garantir 9º dígito em móveis
  if (parsed.country === 'BR' && parsed.getType() && !['MOBILE', 'FIXED_LINE_OR_MOBILE'].includes(parsed.getType()!)) {
    return { ok: false, reason: 'not_mobile', input };
  }

  return {
    ok: true,
    e164: parsed.number,
    countryCode: parsed.country!,
    nationalNumber: parsed.nationalNumber,
  };
}
```

### 4.2 Deduplicação de audiência (zero disparo duplicado)

```typescript name=workers/campaigns/build-audience.ts
/**
 * Regra inviolável: 1 lead = 1 delivery por campanha.
 * A uniqueness constraint em campaign_deliveries (campaign_id, lead_id) é a última defesa.
 * Esta função é a primeira: resolve a audiência DEDUPLICADA antes do enqueue.
 */
export async function buildCampaignAudience(
  db: DrizzleClient,
  tenantId: string,
  query: AudienceQuery,
): Promise<Lead[]> {
  // query: { includeTags: string[], excludeTags: string[], filters: {...} }
  const rows = await db.execute(sql`
    select distinct on (l.id) l.*
    from leads l
    join lead_tags lt on lt.lead_id = l.id
    where l.tenant_id = ${tenantId}
      and l.deleted_at is null
      and l.phone_e164 is not null
      and lt.tag_id = any(${query.includeTagIds})
      and not exists (
        select 1 from lead_tags ltx
        where ltx.lead_id = l.id and ltx.tag_id = any(${query.excludeTagIds ?? []})
      )
    order by l.id
  `);
  return rows;
}
```

### 4.3 Webhook de grupos (Evolution → Hub)

```typescript name=app/api/webhooks/evolution/route.ts
export const POST = withWebhookAuth('evolution', async (req, { tenantId }) => {
  const event = EvolutionEventSchema.parse(await req.json());

  // Idempotência: (instance, event_id) já visto?
  const seen = await redis.set(`idem:evo:${event.id}`, '1', { NX: true, EX: 86400 });
  if (!seen) return Response.json({ ok: true, deduped: true });

  switch (event.event) {
    case 'group.participant.add': {
      for (const jid of event.participants) {
        await enqueue('lead.ingest.group', {
          tenantId,
          source: 'group',
          groupRemoteJid: event.groupJid,
          rawPhone: jidToPhone(jid),
        });
      }
      break;
    }
    // messages.upsert, connection.update, etc
  }
  return Response.json({ ok: true });
});
```

### 4.4 Worker de disparo WABA com throttle e retry

```typescript name=workers/waba-sender.ts
new Worker<WabaSendJob>('waba-send', async (job) => {
  const { tenantId, campaignId, leadId, templateName, variables } = job.data;

  return await withSpan('waba.send', async () => {
    // Insert delivery com UNIQUE (campaign_id, lead_id) — se duplicar, falha aqui
    const [delivery] = await db.insert(campaignDeliveries).values({
      tenantId, campaignId, leadId, status: 'queued',
    }).onConflictDoNothing().returning();
    if (!delivery) return { skipped: 'duplicate' };

    const lead = await db.query.leads.findFirst({ where: eq(leads.id, leadId) });
    if (!lead?.phoneE164) throw new UnrecoverableError('lead_without_phone');

    const res = await metaWabaClient.sendTemplate({
      to: lead.phoneE164,
      templateName,
      variables,
    });

    await db.update(campaignDeliveries)
      .set({ status: 'sent', providerMessageId: res.messageId, sentAt: new Date() })
      .where(eq(campaignDeliveries.id, delivery.id));
  });
}, {
  connection: redis,
  concurrency: 5,
  limiter: { max: 20, duration: 60_000 }, // 20/min — configurável por tenant
  attempts: 5,
  backoff: { type: 'exponential', delay: 2000 },
});
```

---

## 5. Módulos (escopo V1)

### M1 — Auth & Multi-tenancy
- Supabase Auth (email + magic link + TOTP 2FA obrigatório para `owner` e `admin`).
- Convites por e-mail com token JWT curto (TTL 48h).
- Roles: `owner`, `admin`, `operator`, `viewer`.
- Trocador de tenant na UI (cookie `__tenant` assinado).

### M2 — Leads
- CRUD completo + busca full-text (pg_trgm).
- Import CSV com preview, mapeamento de colunas, normalização, relatório de erros.
- Export CSV/JSON (respeitando LGPD — só com consent válido).
- Timeline de eventos (realtime via Supabase Realtime).
- Merge manual de duplicatas.
- Endpoints LGPD: `GET /api/me/data-export`, `DELETE /api/me/erase` (auto-serviço para o lead).

### M3 — Tags & Segmentação
- Tags manuais + tags de sistema (ex.: `group:vip` aplicada por webhook).
- Segmentos salvos (`AudienceQuery` reutilizável).
- Preview de audiência (count + amostra).

### M4 — Disparos em Grupo (Evolution/Z-API)
- Seleção multi-grupo.
- Editor com variáveis (`{{nome}}`), preview, mídia (upload → Supabase Storage).
- Agendamento com `scheduledFor`.
- Throttle configurável + jitter 0–15s entre envios.
- Aquecimento de número (perfil de envio gradual).
- **Fallback defensivo:** se o número desconectar, campanha pausa e alerta via Discord/email.

### M5 — Disparos WABA (Meta Cloud API)
- Sync de templates via `GET /{{business_account_id}}/message_templates`.
- UI de seleção de template com mapeamento de variáveis ↔ campos do lead.
- Validação: só envia se template `APPROVED`.
- Deduplicação cross-canal: se o mesmo lead foi alvo em uma campanha `group` E em uma `waba` na mesma janela, aplicar regra de `channel_priority` definida por campanha.
- Relatório em tempo real (sent/delivered/read/replied/failed).

### M6 — Landing Pages
- Builder baseado em **schema JSON** renderizado por componentes React. Não é "no-code genérico" — é **uma biblioteca curada de blocos premium** (hero, form, depoimentos, FAQ, CTA, timer). Cada bloco é world-class por default.
- Publicação em `lp.{dominio}/{tenant_slug}/{slug}` via Next.js ISR.
- Formulário com normalização server-side, honeypot + reCAPTCHA v3.
- Tracking: UTM, gclid, fbclid, referrer, UA, IP → salva em `landing_submissions`.
- Meta Pixel + GA4 + webhook genérico pós-submit.

### M7 — Integração Calendly
- OAuth v2, sync de event types e scheduled events via webhook Calendly.
- Ao agendar:
  1. Cria/atualiza lead pelo e-mail do invitee.
  2. Registra `lead_events.type = 'calendly.scheduled'`.
  3. Envia template WABA `confirmacao_agendamento` para o lead.
  4. Posta mensagem no grupo "Agenda" via Evolution (template interno configurável).
  5. Agenda lembretes: D-1 e T-60min.

### M8 — Integração Gather v2
- Trigger: webhook de "novo membro" da plataforma Coda Comunidade (`codacomunidade.com`).
- Ação: chamada à API Gather v2 para criar convite, envio por e-mail + WABA.

### M9 — Integração n8n (bidirecional)
- **Out:** cada evento importante (`lead.created`, `campaign.completed`, etc) pode disparar webhook configurável → n8n.
- **In:** endpoint `POST /api/v1/ingest/lead` autenticado por API key por tenant, para n8n empurrar leads de fontes legadas.

### M10 — Observabilidade & Auditoria
- `audit_log` append-only para toda ação sensível.
- Sentry (erros frontend + backend + workers).
- OpenTelemetry → Grafana Cloud free tier.
- BetterStack para status page pública.

---

## 6. Design System (criado do zero)

**Nome provisório:** `hub/ui`.
**Filosofia:** Linear × Stripe × Vercel, dark-first, com alma editorial brasileira.

**Fundações:**
- **Tipografia:** `Geist Sans` (UI) + `Geist Mono` (código) + `Fraunces` (display editorial em headers grandes).
- **Paleta dark-first:** background `oklch(0.14 0 0)`, surface 1/2/3 em escala perceptual OKLCH, accent em tom único customizável por tenant (default: `oklch(0.75 0.15 250)` — azul elétrico).
- **Grid:** 4px base, 12 colunas fluid.
- **Motion:** Framer Motion com curvas customizadas (`[0.22, 1, 0.36, 1]`), duração 150–350ms. Nunca `ease-in-out` default.
- **Componentes base:** shadcn/ui como **esqueleto**, tudo reestilizado. Radix primitives para acessibilidade.
- **Densidade:** duas densidades (compact para power users, comfortable default).
- **Vazio é conteúdo.** Empty states ilustrados e úteis — não "nenhum dado encontrado".

**Componentes críticos a construir com cuidado cirúrgico:**
- `DataTable` (com virtualização, coluna congelada, filtros inline).
- `CommandPalette` (⌘K global).
- `AudienceBuilder` (builder visual de query com preview de count em tempo real).
- `MessageComposer` (editor com preview WhatsApp fiel, variáveis autocomplete, contador de caracteres por template).
- `LandingBuilder` (biblioteca de blocos + config inline).

---

## 7. Segurança

| Camada | Controle |
|---|---|
| Rede | Cloudflare na frente, WAF ativo, rate limit 100 req/min por IP em rotas públicas |
| App | CSP estrito, HSTS preload, cookies `__Secure-`, SameSite=Lax |
| Auth | PKCE, 2FA TOTP obrigatório para admin+, session rotation a cada 24h |
| DB | RLS em toda tabela multi-tenant, conexões via PgBouncer, service role apenas em workers |
| Secrets | Supabase Vault + Doppler para env. Zero secret em código. |
| Webhooks in | HMAC-SHA256 + idempotency key + timestamp ≤ 5min |
| Webhooks out | Signature header + retry com backoff |
| Credenciais de integração | Encriptadas com `pgsodium` em repouso |
| Backups | Supabase PITR 7 dias + dump diário para R2 |
| Vulnerabilidades | `pnpm audit` no CI, Snyk gratuito, renovate bot |
| LGPD | Consent log imutável, endpoint de portabilidade e exclusão, DPA com Supabase/Meta, registro de base legal por lead |

**Ação crítica antes do go-live:** contratar DPO as-a-service (ex.: privacytools.com.br) ou formalizar um responsável interno. Sem DPO formalizado, **não publicar landing pages externas**.

---

## 8. Infraestrutura (budget R$ 500/mês)

| Serviço | Uso | Custo estimado |
|---|---|---|
| **Supabase Pro** | DB + Auth + Storage + Realtime | USD 25 ≈ R$ 135 |
| **Vercel Pro** *(ou Hobby + Fly)* | Frontend Next.js + Edge | Hobby R$ 0 (começa aqui) |
| **Fly.io** | Workers NestJS + BullMQ | R$ 0–50 (free tier + scale-to-zero) |
| **Upstash Redis** | Fila + rate limit + cache | R$ 0–30 (pay-per-request) |
| **Hetzner CX22** | Evolution API + n8n self-hosted | R$ 45 (EUR 4.5) |
| **Cloudflare** | DNS + WAF + R2 backups | R$ 0 |
| **Sentry Team** | Error tracking | R$ 130 (USD 26) — **opcional V1, pode começar free** |
| **Resend** | E-mails transacionais | R$ 0–20 (3k/mês free) |
| **Domínio + TLS** | | R$ 5/mês amortizado |
| **Total V1 essencial** | | **≈ R$ 230–280/mês** |
| **Folga para Sentry + crescimento** | | até R$ 500 |

**Decisão:** iniciar em Vercel Hobby + Supabase Pro + Hetzner + Upstash free. Sobe pra Vercel Pro apenas quando tráfego externo das LPs justificar.

---

## 9. Roadmap de Execução

### Sprint 0 (3 dias) — Fundação
- Monorepo Turborepo: `apps/web`, `apps/workers`, `packages/db`, `packages/ui`, `packages/config`.
- Drizzle schema + migrations + seed.
- CI GitHub Actions: lint (biome) + typecheck + test (vitest) + migrate check.
- Infra as Code: Terraform para Supabase + Fly + Cloudflare.

### Sprint 1–2 (2 sem) — Core
- Auth + multi-tenancy + RBAC + convites.
- CRUD de leads + normalizador + dedupe + tags + import CSV.
- Design system v0 + shell da aplicação + command palette.

### Sprint 3 (1 sem) — WABA
- Integração Meta Cloud API + sync de templates.
- Worker de disparo + relatórios.

### Sprint 4 (1 sem) — Evolution + Grupos
- Provisionamento Evolution self-hosted.
- Webhook de grupos → ingest.
- Disparo em grupo com throttle.

### Sprint 5 (1 sem) — Landing Pages
- Builder de schema + 6 blocos premium.
- Publish/preview + tracking completo.

### Sprint 6 (1 sem) — Calendly + Gather + n8n
- Integrações + grupo "Agenda" automatizado.

### Sprint 7 (3 dias) — Hardening pré-produção
- Pen test básico (OWASP ZAP).
- Carga com k6 (10k deliveries em 1h).
- Status page + runbooks + on-call.

**Total: 7 semanas até produção.**

---

## 10. Métricas de Sucesso

| KPI | Alvo 90 dias |
|---|---|
| Leads centralizados vs. entradas em grupos | ≥ 99% |
| Tempo para lançar campanha WABA | < 3 min (do zero ao enviado) |
| Taxa de duplicidade em disparos | **0%** (garantido por constraint) |
| Taxa de entrega WABA | ≥ 97% |
| Eventos Calendly publicados no grupo Agenda | 100% |
| Uptime | 99.5% |
| p95 latência UI | < 300ms |
| Erros Sentry/dia | < 5 não-resolvidos |

---

## 11. Riscos e Mitigações

| Risco | Severidade | Mitigação |
|---|---|---|
| Banimento do número não-oficial | Alta | Número dedicado, aquecimento, throttle agressivo, monitor de saúde da sessão, plano B: fallback para WABA com template de reengajamento |
| Reprovação de template WABA em massa | Média | Biblioteca versionada de templates, review interno antes de submeter, categorização correta (MARKETING vs UTILITY) |
| LGPD sem DPO | Alta | Formalizar DPO antes de qualquer LP pública; cláusula de consentimento explícita; DPA assinado com todos processadores |
| Custo escalando além de R$500 | Média | Alertas de billing em Supabase e Fly; cap no Upstash; revisão mensal |
| Evolution API quebrar em update do WhatsApp | Média | Versão fixada no Docker, canal Discord Evolution monitorado, playbook de rollback |
| Multi-tenant leak | Crítica | RLS em toda tabela + testes automatizados de isolamento no CI |

---

## 12. Decisões em Aberto (precisam de resposta antes do Sprint 1)

1. **Domínio principal** do sistema? (ex.: `hub.suamarca.com.br`, `lp.suamarca.com.br`) R= `hub.codacomunidade.com`
2. **Nome do produto** (codinome "Hub" é temporário).
3. **DPO:** contratar serviço terceirizado ou designar interno?
4. **Identidade visual:** existe logo/marca da comunidade para derivar o primeiro tema, ou criar identidade nova para o Hub? R= não
5. **API key por tenant para n8n:** rotação automática (90 dias) ou manual? R= Automatica 90 dias

---

## 13. Definição de Pronto (DoD) por feature

Uma feature só vai pra main se:
- [x] TypeScript strict sem `any`.
- [x] Cobertura de testes ≥ 80% em lógica de domínio, 100% em normalização/dedupe/RLS.
- [x] Teste de isolamento multi-tenant passando.
- [x] Zod em toda borda (HTTP, webhook, worker input).
- [x] Log estruturado com `tenant_id` + `request_id`.
- [x] Auditado em `audit_log` se for ação sensível.
- [x] Documentado em `/docs` (MDX).
- [x] Review de design aprovado (padrão Linear/Stripe/Vercel).
- [x] Sem regressão de Lighthouse (Performance ≥ 95, A11y = 100).
- [x] Runbook atualizado se introduz nova dependência operacional.

---
