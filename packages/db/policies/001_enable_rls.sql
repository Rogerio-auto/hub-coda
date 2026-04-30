-- -----------------------------------------------------------------------------
-- Enable Row Level Security on every multi-tenant table.
-- -----------------------------------------------------------------------------
-- Default posture: DENY. No policy = no access.
-- Each policy below uses the helper `auth.uid()` provided by Supabase Auth
-- (mirrored locally by scripts/db/init.sql) to identify the current user.
-- -----------------------------------------------------------------------------

alter table public.tenants               enable row level security;
alter table public.users                 enable row level security;
alter table public.memberships           enable row level security;
alter table public.invites               enable row level security;

alter table public.leads                 enable row level security;
alter table public.tags                  enable row level security;
alter table public.lead_tags             enable row level security;
alter table public.lead_events           enable row level security;

alter table public.whatsapp_instances    enable row level security;
alter table public.whatsapp_groups       enable row level security;
alter table public.waba_templates        enable row level security;
alter table public.campaigns             enable row level security;
alter table public.campaign_deliveries   enable row level security;

alter table public.landing_pages         enable row level security;
alter table public.landing_submissions   enable row level security;

alter table public.integrations          enable row level security;
alter table public.api_keys              enable row level security;
alter table public.webhook_subscriptions enable row level security;
alter table public.audit_log             enable row level security;

-- Force RLS even for table owners (Supabase service_role bypasses only via
-- explicit grants issued from migrations, never via implicit ownership).
alter table public.tenants               force row level security;
alter table public.memberships           force row level security;
alter table public.invites               force row level security;
alter table public.leads                 force row level security;
alter table public.tags                  force row level security;
alter table public.lead_tags             force row level security;
alter table public.lead_events           force row level security;
alter table public.whatsapp_instances    force row level security;
alter table public.whatsapp_groups       force row level security;
alter table public.waba_templates        force row level security;
alter table public.campaigns             force row level security;
alter table public.campaign_deliveries   force row level security;
alter table public.landing_pages         force row level security;
alter table public.landing_submissions   force row level security;
alter table public.integrations          force row level security;
alter table public.api_keys              force row level security;
alter table public.webhook_subscriptions force row level security;
alter table public.audit_log             force row level security;
