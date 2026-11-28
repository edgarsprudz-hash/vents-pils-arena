create table if not exists public.smm_daily_content (
  id uuid primary key default gen_random_uuid(),
  refresh_date date not null unique,
  content jsonb not null,
  source_context jsonb not null default '{}'::jsonb,
  generated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists smm_daily_content_generated_at_idx
  on public.smm_daily_content (generated_at desc);

alter table public.smm_daily_content enable row level security;

-- No client-facing policies are intentionally created.
-- Reads and writes are performed only by server routes using the service-role key.
revoke all on table public.smm_daily_content from anon, authenticated;
grant all on table public.smm_daily_content to service_role;
