-- -----------------------------------------------------------------------------
-- Keep `updated_at` fresh without relying on app code.
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare
  t text;
  tbls text[] := array[
    'tenants','users','leads','landing_pages','integrations'
  ];
begin
  foreach t in array tbls loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format(
      'create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;
