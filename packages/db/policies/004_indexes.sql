-- -----------------------------------------------------------------------------
-- Additional indexes that Drizzle cannot express cleanly.
-- -----------------------------------------------------------------------------

-- Full-text search via pg_trgm on leads.
create index if not exists leads_fullname_trgm_idx
  on public.leads using gin (full_name gin_trgm_ops)
  where deleted_at is null;

create index if not exists leads_email_trgm_idx
  on public.leads using gin (email gin_trgm_ops)
  where deleted_at is null;

create index if not exists leads_phone_trgm_idx
  on public.leads using gin (phone_e164 gin_trgm_ops)
  where deleted_at is null;
