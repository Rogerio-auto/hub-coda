import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { leads, tags } from './leads.ts';
import { tenants, users } from './tenancy.ts';

export const whatsappInstances = pgTable(
  'whatsapp_instances',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    instanceName: text().notNull(),
    provider: text({ enum: ['evolution', 'z_api'] }).notNull().default('evolution'),
    phoneE164: text(),
    status: text({
      enum: ['connected', 'disconnected', 'qr', 'error', 'disabled'],
    })
      .notNull()
      .default('disconnected'),
    lastSeenAt: timestamp({ withTimezone: true }),
    settings: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('wa_instance_tenant_name_uniq').on(t.tenantId, t.instanceName)],
);

export const whatsappGroups = pgTable(
  'whatsapp_groups',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    instanceId: uuid()
      .notNull()
      .references(() => whatsappInstances.id, { onDelete: 'cascade' }),
    remoteJid: text().notNull(),
    name: text().notNull(),
    monitored: boolean().notNull().default(false),
    autoTagId: uuid().references(() => tags.id, { onDelete: 'set null' }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('wa_groups_tenant_remote_uniq').on(t.tenantId, t.remoteJid)],
);

export const wabaTemplates = pgTable(
  'waba_templates',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    metaTemplateId: text().notNull(),
    name: text().notNull(),
    language: text().notNull(),
    category: text().notNull(),
    status: text().notNull(),
    bodySchema: jsonb()
      .$type<Array<{ index: number; name: string; example: string }>>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    rawTemplate: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    syncedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('waba_templates_tenant_name_lang_uniq').on(t.tenantId, t.name, t.language),
    index('waba_templates_tenant_status_idx').on(t.tenantId, t.status),
  ],
);

export const campaigns = pgTable(
  'campaigns',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    createdBy: uuid().references(() => users.id, { onDelete: 'set null' }),
    name: text().notNull(),
    channel: text({ enum: ['waba', 'group'] }).notNull(),
    payload: jsonb().$type<Record<string, unknown>>().notNull(),
    audienceQuery: jsonb().$type<Record<string, unknown>>().notNull(),
    status: text({
      enum: ['draft', 'scheduled', 'running', 'completed', 'failed', 'canceled'],
    })
      .notNull()
      .default('draft'),
    scheduledFor: timestamp({ withTimezone: true }),
    startedAt: timestamp({ withTimezone: true }),
    completedAt: timestamp({ withTimezone: true }),
    throttleRatePerMinute: integer().notNull().default(20),
    /** Hash of (tenant, channel, audience, payload) — blocks accidental double-send. */
    dedupeKey: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('campaigns_tenant_dedupe_uniq').on(t.tenantId, t.dedupeKey),
    index('campaigns_tenant_status_idx').on(t.tenantId, t.status),
  ],
);

export const campaignDeliveries = pgTable(
  'campaign_deliveries',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    campaignId: uuid()
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    leadId: uuid().references(() => leads.id, { onDelete: 'set null' }),
    status: text({
      enum: ['queued', 'sent', 'delivered', 'read', 'replied', 'failed'],
    }).notNull(),
    providerMessageId: text(),
    errorCode: text(),
    errorMessage: text(),
    queuedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    sentAt: timestamp({ withTimezone: true }),
    deliveredAt: timestamp({ withTimezone: true }),
    readAt: timestamp({ withTimezone: true }),
    repliedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    // THE non-negotiable constraint — 1 delivery per (campaign, lead).
    uniqueIndex('deliveries_campaign_lead_uniq').on(t.campaignId, t.leadId),
    index('deliveries_campaign_status_idx').on(t.campaignId, t.status),
    index('deliveries_provider_msg_idx').on(t.providerMessageId),
  ],
);

export type WhatsappInstance = typeof whatsappInstances.$inferSelect;
export type WhatsappGroup = typeof whatsappGroups.$inferSelect;
export type WabaTemplate = typeof wabaTemplates.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type CampaignDelivery = typeof campaignDeliveries.$inferSelect;
