-- -----------------------------------------------------------------------------
-- Hub — Postgres init (local dev)
-- -----------------------------------------------------------------------------
-- Executed once when the Postgres volume is first created. Mirrors the
-- extensions that Supabase provides out of the box, so local dev behaves the
-- same way as production.
-- -----------------------------------------------------------------------------

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
create extension if not exists btree_gin;
create extension if not exists citext;

-- Mimic Supabase `auth` schema shape lightly so RLS policies compile locally.
create schema if not exists auth;

create or replace function auth.uid() returns uuid
  language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

create or replace function auth.role() returns text
  language sql stable
  as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon') $$;
