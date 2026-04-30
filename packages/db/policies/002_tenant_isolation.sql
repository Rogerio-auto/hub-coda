-- -----------------------------------------------------------------------------
-- Tenant isolation policies.
-- -----------------------------------------------------------------------------
-- Access model:
--   • SELECT — any membership row for the tenant.
--   • INSERT/UPDATE/DELETE — role must be owner | admin | operator.
--   • audit_log is INSERT-only for any tenant member; SELECT for any; no UPDATE/DELETE.
-- The helper `public.is_tenant_member` and `public.has_tenant_write`
-- centralize the membership check so policy definitions stay short.
-- -----------------------------------------------------------------------------

create or replace function public.is_tenant_member(_tenant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = _tenant
      and m.user_id   = auth.uid()
  );
$$;

create or replace function public.has_tenant_write(_tenant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = _tenant
      and m.user_id   = auth.uid()
      and m.role in ('owner','admin','operator')
  );
$$;

create or replace function public.has_tenant_admin(_tenant uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = _tenant
      and m.user_id   = auth.uid()
      and m.role in ('owner','admin')
  );
$$;

-- Helper macro via repeated blocks (Postgres has no real macros).
-- Each block installs the four standard policies on a table whose tenant
-- column is `tenant_id`.

do $$ begin
  perform 1;
end $$;

-- ----- tenants -----
drop policy if exists tenants_select on public.tenants;
create policy tenants_select on public.tenants
  for select using (public.is_tenant_member(id));

drop policy if exists tenants_update on public.tenants;
create policy tenants_update on public.tenants
  for update using (public.has_tenant_admin(id))
            with check (public.has_tenant_admin(id));

-- ----- memberships -----
drop policy if exists memberships_select on public.memberships;
create policy memberships_select on public.memberships
  for select using (
    user_id = auth.uid()
    or public.is_tenant_member(tenant_id)
  );

drop policy if exists memberships_write on public.memberships;
create policy memberships_write on public.memberships
  for all using (public.has_tenant_admin(tenant_id))
          with check (public.has_tenant_admin(tenant_id));

-- ----- invites -----
drop policy if exists invites_rw on public.invites;
create policy invites_rw on public.invites
  for all using (public.has_tenant_admin(tenant_id))
          with check (public.has_tenant_admin(tenant_id));

-- Reusable template for (tenant_id) tables — SELECT for members, write for operator+
do $$
declare
  t text;
  tbls text[] := array[
    'leads','tags','lead_tags','lead_events',
    'whatsapp_instances','whatsapp_groups','waba_templates',
    'campaigns','campaign_deliveries',
    'landing_pages','landing_submissions',
    'integrations','api_keys','webhook_subscriptions'
  ];
begin
  foreach t in array tbls loop
    execute format('drop policy if exists %I_select on public.%I', t, t);
    execute format(
      'create policy %I_select on public.%I for select using (%s)',
      t, t,
      case
        when t = 'lead_tags'
          then 'exists (select 1 from public.leads l where l.id = lead_id and public.is_tenant_member(l.tenant_id))'
        else 'public.is_tenant_member(tenant_id)'
      end
    );

    execute format('drop policy if exists %I_write on public.%I', t, t);
    execute format(
      'create policy %I_write on public.%I for all using (%s) with check (%s)',
      t, t,
      case
        when t = 'lead_tags'
          then 'exists (select 1 from public.leads l where l.id = lead_id and public.has_tenant_write(l.tenant_id))'
        else 'public.has_tenant_write(tenant_id)'
      end,
      case
        when t = 'lead_tags'
          then 'exists (select 1 from public.leads l where l.id = lead_id and public.has_tenant_write(l.tenant_id))'
        else 'public.has_tenant_write(tenant_id)'
      end
    );
  end loop;
end $$;

-- ----- audit_log (append-only) -----
drop policy if exists audit_select on public.audit_log;
create policy audit_select on public.audit_log
  for select using (public.is_tenant_member(tenant_id));

drop policy if exists audit_insert on public.audit_log;
create policy audit_insert on public.audit_log
  for insert with check (public.is_tenant_member(tenant_id));

-- Block UPDATE/DELETE on audit_log even for service_role via trigger guard
-- (RLS alone can't block service_role; triggers can).
create or replace function public.audit_log_block_mutation()
returns trigger language plpgsql as $$
begin
  raise exception 'audit_log is append-only';
end $$;

drop trigger if exists audit_log_no_update on public.audit_log;
create trigger audit_log_no_update before update on public.audit_log
  for each row execute function public.audit_log_block_mutation();

drop trigger if exists audit_log_no_delete on public.audit_log;
create trigger audit_log_no_delete before delete on public.audit_log
  for each row execute function public.audit_log_block_mutation();

-- ----- users -----
-- Users can read themselves and any user who shares a tenant with them.
drop policy if exists users_select on public.users;
create policy users_select on public.users
  for select using (
    id = auth.uid()
    or exists (
      select 1 from public.memberships m1
      join public.memberships m2 on m2.tenant_id = m1.tenant_id
      where m1.user_id = auth.uid() and m2.user_id = users.id
    )
  );

drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users
  for update using (id = auth.uid()) with check (id = auth.uid());
