import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { tenants } from './tenancy.ts';

export const leads = pgTable(
  'leads',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    phoneE164: text(),
    email: text(),
    fullName: text(),
    /** Origem do primeiro contato: lp | group | import | manual | calendly | gather | api | n8n */
    firstSource: text().notNull(),
    /** LGPD: consent | legitimate_interest | contract */
    legalBasis: text().notNull().default('consent'),
    consentedAt: timestamp({ withTimezone: true }),
    consentEvidence: jsonb().$type<Record<string, unknown>>(),
    customFields: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    // Unique per tenant only when value is not null — enforced via partial
    // index in the migration (Drizzle can't express `where` here without raw).
    uniqueIndex('leads_tenant_phone_uniq')
      .on(t.tenantId, t.phoneE164)
      .where(sql`${t.phoneE164} is not null and ${t.deletedAt} is null`),
    uniqueIndex('leads_tenant_email_uniq')
      .on(t.tenantId, t.email)
      .where(sql`${t.email} is not null and ${t.deletedAt} is null`),
    index('leads_tenant_created_idx').on(t.tenantId, t.createdAt.desc()),
    index('leads_tenant_source_idx').on(t.tenantId, t.firstSource),
  ],
);

export const tags = pgTable(
  'tags',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    key: text().notNull(),
    label: text().notNull(),
    color: text(),
    system: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('tags_tenant_key_uniq').on(t.tenantId, t.key)],
);

export const leadTags = pgTable(
  'lead_tags',
  {
    leadId: uuid()
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    tagId: uuid()
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
    appliedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.leadId, t.tagId] }),
    index('lead_tags_tag_idx').on(t.tagId),
  ],
);

/**
 * Append-only event log for a lead. Never updated or deleted.
 * Used to power timelines and audit trails.
 */
export const leadEvents = pgTable(
  'lead_events',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    leadId: uuid()
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    type: text().notNull(),
    payload: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    occurredAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('lead_events_lead_time_idx').on(t.leadId, t.occurredAt.desc()),
    index('lead_events_tenant_type_idx').on(t.tenantId, t.type),
  ],
);

export type Lead = typeof leads.$inferSelect;
export type Tag = typeof tags.$inferSelect;
export type LeadTag = typeof leadTags.$inferSelect;
export type LeadEvent = typeof leadEvents.$inferSelect;
