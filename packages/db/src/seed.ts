import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { faker } from '@faker-js/faker/locale/pt_BR';
import { eq } from 'drizzle-orm';
import { normalizePhone } from '@hub/shared/phone';
import { createDbClientDirect } from './client.ts';
import {
  campaigns,
  leadEvents,
  leadTags,
  leads,
  memberships,
  tags,
  tenants,
  users,
} from './schema/index.ts';

export const DEV_MEMBERSHIP_ROLES = ['owner', 'admin', 'operator', 'viewer'] as const;

export const DEV_TAG_SEEDS = [
  { key: 'vip', label: 'VIP', color: 'oklch(0.75 0.15 40)' },
  { key: 'aluno-2024', label: 'Aluno 2024', color: 'oklch(0.72 0.12 230)' },
  { key: 'prospect', label: 'Prospect', color: 'oklch(0.72 0.10 150)' },
  {
    key: 'grupo-abertura',
    label: 'Grupo — Abertura',
    color: 'oklch(0.70 0.14 300)',
    system: true,
  },
] as const;

export const DEV_LEAD_SOURCES = ['lp', 'group', 'import', 'manual', 'calendly'] as const;

export function assertSeedAllowed(env: NodeJS.ProcessEnv): void {
  if (env.NODE_ENV === 'production') {
    throw new Error('seed must never run in production');
  }
}

export function resolveSeedDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.DATABASE_URL_DIRECT ?? env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is required');

  return url;
}

/**
 * Seed for local development only. Idempotent by tenant slug.
 */
async function main() {
  assertSeedAllowed(process.env);
  const url = resolveSeedDatabaseUrl(process.env);

  const client = createDbClientDirect(url);
  const { db } = client;

  console.info('[seed] creating dev tenant…');

  // Idempotent tenant.
  const existing = await db.select().from(tenants).where(eq(tenants.slug, 'dev')).limit(1);
  let tenantId: string;
  if (existing[0]) {
    tenantId = existing[0].id;
    console.info(`[seed] tenant already exists: ${tenantId}`);
  } else {
    const [row] = await db
      .insert(tenants)
      .values({ slug: 'dev', name: 'Coda Comunidade (dev)', planTier: 'internal' })
      .returning({ id: tenants.id });
    tenantId = row!.id;
  }

  // Seed users (mirroring what Supabase Auth would create).
  for (const role of DEV_MEMBERSHIP_ROLES) {
    const email = `${role}@hub.local`;
    const userId = randomUUID();
    await db
      .insert(users)
      .values({ id: userId, email, fullName: `Dev ${role}` })
      .onConflictDoNothing();
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const uid = existingUser[0]?.id ?? userId;
    await db
      .insert(memberships)
      .values({ tenantId, userId: uid, role })
      .onConflictDoNothing();
  }

  // Tags
  for (const t of DEV_TAG_SEEDS) {
    await db.insert(tags).values({ tenantId, ...t }).onConflictDoNothing();
  }
  const tagRows = await db.select().from(tags).where(eq(tags.tenantId, tenantId));

  // Leads — 50 realistic BR entries
  console.info('[seed] creating 50 dev leads…');
  let createdLeads = 0;
  for (let i = 0; i < 50; i++) {
    const rawPhone = faker.phone.number({ style: 'national' });
    const normalized = normalizePhone(rawPhone);
    const phoneE164 = normalized.ok ? normalized.e164 : null;
    const email = faker.internet.email().toLowerCase();
    const firstSource = DEV_LEAD_SOURCES[i % DEV_LEAD_SOURCES.length] ?? 'manual';

    const [lead] = await db
      .insert(leads)
      .values({
        tenantId,
        fullName: faker.person.fullName(),
        phoneE164,
        email,
        firstSource,
        legalBasis: 'consent',
        consentedAt: new Date(),
      })
      .onConflictDoNothing()
      .returning({ id: leads.id });

    if (!lead) continue;
    createdLeads++;

    // Random tag assignment
    const tag = tagRows[i % tagRows.length];
    if (tag) {
      await db
        .insert(leadTags)
        .values({ leadId: lead.id, tagId: tag.id })
        .onConflictDoNothing();
    }

    await db.insert(leadEvents).values({
      tenantId,
      leadId: lead.id,
      type: 'lp.submitted',
      payload: { source: firstSource },
    });
  }

  // Campaigns
  const campaignSeeds = [
    { name: 'Campanha teste — draft', channel: 'waba' as const, status: 'draft' as const },
    { name: 'Aquecimento grupo', channel: 'group' as const, status: 'running' as const },
    { name: 'Boas-vindas WABA', channel: 'waba' as const, status: 'completed' as const },
  ];
  for (const c of campaignSeeds) {
    await db
      .insert(campaigns)
      .values({
        tenantId,
        name: c.name,
        channel: c.channel,
        status: c.status,
        payload: {},
        audienceQuery: { includeTagIds: [tagRows[0]?.id].filter(Boolean) },
        dedupeKey: randomUUID(),
      })
      .onConflictDoNothing();
  }

  await client.close();
  console.info(`[seed] done. tenant=${tenantId} leads=${createdLeads}`);
}

function isDirectExecution(): boolean {
  const entrypoint = process.argv[1];
  if (!entrypoint) return false;

  return import.meta.url === pathToFileURL(entrypoint).href;
}

if (isDirectExecution()) {
  main().catch((e) => {
    console.error('[seed] failed:', e);
    process.exit(1);
  });
}
