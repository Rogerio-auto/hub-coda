import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { tenants, users } from './tenancy.ts';

export const integrations = pgTable(
  'integrations',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    provider: text({
      enum: ['calendly', 'gather', 'coda', 'meta_waba', 'evolution', 'n8n'],
    }).notNull(),
    /** Credentials are encrypted via pgsodium before write (see migration hook). */
    credentialsEncrypted: text().notNull(),
    config: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    status: text({ enum: ['active', 'error', 'disabled'] }).notNull().default('active'),
    lastSyncAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('integrations_tenant_provider_uniq').on(t.tenantId, t.provider)],
);

/**
 * Per-tenant API keys for n8n (and other external ingestors).
 * Rotated every 90 days by a scheduled worker; previous version kept for TTL.
 */
export const apiKeys = pgTable(
  'api_keys',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    label: text().notNull(),
    /** Hash of the API key; raw value is shown once on creation and never stored. */
    keyHash: text().notNull(),
    keyPrefix: text().notNull(),
    scopes: jsonb().$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    expiresAt: timestamp({ withTimezone: true }),
    revokedAt: timestamp({ withTimezone: true }),
    lastUsedAt: timestamp({ withTimezone: true }),
    createdBy: uuid().references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('api_keys_hash_uniq').on(t.keyHash),
    index('api_keys_tenant_idx').on(t.tenantId),
  ],
);

/** Outbound webhook destinations (Hub → n8n / customer endpoints). */
export const webhookSubscriptions = pgTable(
  'webhook_subscriptions',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    targetUrl: text().notNull(),
    signingSecretEncrypted: text().notNull(),
    events: jsonb().$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    active: text({ enum: ['active', 'paused'] }).notNull().default('active'),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('webhook_subs_tenant_idx').on(t.tenantId)],
);

/**
 * Append-only audit trail. No UPDATE or DELETE allowed (enforced by policy).
 */
export const auditLog = pgTable(
  'audit_log',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    actorUserId: uuid().references(() => users.id, { onDelete: 'set null' }),
    action: text().notNull(),
    resourceType: text().notNull(),
    resourceId: text().notNull(),
    diff: jsonb().$type<Record<string, unknown>>(),
    ip: text(),
    userAgent: text(),
    at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('audit_tenant_time_idx').on(t.tenantId, t.at.desc()),
    index('audit_resource_idx').on(t.resourceType, t.resourceId),
  ],
);

export type Integration = typeof integrations.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
export type WebhookSubscription = typeof webhookSubscriptions.$inferSelect;
export type AuditLogEntry = typeof auditLog.$inferSelect;
