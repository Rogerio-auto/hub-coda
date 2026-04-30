import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const policiesDir = join(here, '..', 'policies');

const enableRlsSql = readFileSync(join(policiesDir, '001_enable_rls.sql'), 'utf8');
const tenantIsolationSql = readFileSync(join(policiesDir, '002_tenant_isolation.sql'), 'utf8');
const triggerSql = readFileSync(join(policiesDir, '003_updated_at_triggers.sql'), 'utf8');
const indexSql = readFileSync(join(policiesDir, '004_indexes.sql'), 'utf8');

const protectedTables = [
  'tenants',
  'users',
  'memberships',
  'invites',
  'leads',
  'tags',
  'lead_tags',
  'lead_events',
  'whatsapp_instances',
  'whatsapp_groups',
  'waba_templates',
  'campaigns',
  'campaign_deliveries',
  'landing_pages',
  'landing_submissions',
  'integrations',
  'api_keys',
  'webhook_subscriptions',
  'audit_log',
];

const forcedTables = protectedTables.filter((table) => table !== 'users');

const tenantLoopTables = [
  'leads',
  'tags',
  'lead_tags',
  'lead_events',
  'whatsapp_instances',
  'whatsapp_groups',
  'waba_templates',
  'campaigns',
  'campaign_deliveries',
  'landing_pages',
  'landing_submissions',
  'integrations',
  'api_keys',
  'webhook_subscriptions',
];

describe('policy contracts', () => {
  it('enables RLS across every protected table', () => {
    for (const table of protectedTables) {
      expect(enableRlsSql).toMatch(
        new RegExp(`alter table public\\.${table}\\s+enable row level security;`),
      );
    }
  });

  it('forces RLS for every tenant-scoped table', () => {
    for (const table of forcedTables) {
      expect(enableRlsSql).toMatch(
        new RegExp(`alter table public\\.${table}\\s+force row level security;`),
      );
    }
  });

  it('defines helper functions for membership and write access', () => {
    expect(tenantIsolationSql).toContain('create or replace function public.is_tenant_member');
    expect(tenantIsolationSql).toContain('create or replace function public.has_tenant_write');
    expect(tenantIsolationSql).toContain('create or replace function public.has_tenant_admin');
    expect(tenantIsolationSql).toContain("and m.role in ('owner','admin','operator')");
    expect(tenantIsolationSql).toContain("and m.role in ('owner','admin')");
  });

  it('covers every tenant table in the reusable policy loop', () => {
    for (const table of tenantLoopTables) {
      expect(tenantIsolationSql).toContain(`'${table}'`);
    }

    expect(tenantIsolationSql).toContain('public.is_tenant_member(tenant_id)');
    expect(tenantIsolationSql).toContain('public.has_tenant_write(tenant_id)');
    expect(tenantIsolationSql).toContain('where l.id = lead_id and public.has_tenant_write(l.tenant_id)');
  });

  it('keeps audit_log append-only and tenant-bound', () => {
    expect(tenantIsolationSql).toContain('create policy audit_select on public.audit_log');
    expect(tenantIsolationSql).toContain('for select using (public.is_tenant_member(tenant_id))');
    expect(tenantIsolationSql).toContain('create policy audit_insert on public.audit_log');
    expect(tenantIsolationSql).toContain('for insert with check (public.is_tenant_member(tenant_id))');
    expect(tenantIsolationSql).toContain("raise exception 'audit_log is append-only'");
    expect(tenantIsolationSql).toContain('create trigger audit_log_no_update before update on public.audit_log');
    expect(tenantIsolationSql).toContain('create trigger audit_log_no_delete before delete on public.audit_log');
  });

  it('keeps updated_at triggers and trigram indexes in place', () => {
    expect(triggerSql).toContain('create or replace function public.set_updated_at()');
    expect(triggerSql).toContain("'tenants','users','leads','landing_pages','integrations'");
    expect(indexSql).toContain('create index if not exists leads_fullname_trgm_idx');
    expect(indexSql).toContain('create index if not exists leads_email_trgm_idx');
    expect(indexSql).toContain('create index if not exists leads_phone_trgm_idx');
  });
});