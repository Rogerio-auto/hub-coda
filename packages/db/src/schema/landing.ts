import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { leads } from './leads.ts';
import { tenants } from './tenancy.ts';

export const landingPages = pgTable(
  'landing_pages',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    slug: text().notNull(),
    title: text().notNull(),
    schema: jsonb().$type<Record<string, unknown>>().notNull(),
    published: boolean().notNull().default(false),
    publishedAt: timestamp({ withTimezone: true }),
    redirectUrl: text(),
    pixelConfig: jsonb().$type<Record<string, unknown>>(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('lp_tenant_slug_uniq').on(t.tenantId, t.slug)],
);

export const landingSubmissions = pgTable(
  'landing_submissions',
  {
    id: uuid().primaryKey().defaultRandom(),
    tenantId: uuid()
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    pageId: uuid()
      .notNull()
      .references(() => landingPages.id, { onDelete: 'cascade' }),
    leadId: uuid().references(() => leads.id, { onDelete: 'set null' }),
    rawPayload: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    utm: jsonb().$type<Record<string, unknown>>(),
    ip: text(),
    userAgent: text(),
    submittedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('lp_submissions_page_time_idx').on(t.pageId, t.submittedAt.desc()),
    index('lp_submissions_tenant_idx').on(t.tenantId),
  ],
);

export type LandingPage = typeof landingPages.$inferSelect;
export type LandingSubmission = typeof landingSubmissions.$inferSelect;
