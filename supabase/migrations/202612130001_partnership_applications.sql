create table if not exists public.partnership_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  creator_type text not null,
  email text not null,
  country text not null,
  age integer,
  platforms text[] not null default '{}',
  channel_url text not null,
  followers text,
  average_views text,
  proposal text not null,
  status text not null default 'NEW' check (status in ('NEW','REVIEWING','ACCEPTED','REJECTED')),
  internal_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.partnership_applications enable row level security;
revoke all on public.partnership_applications from anon, authenticated;
grant all on public.partnership_applications to service_role;

create index if not exists partnership_applications_created_at_idx on public.partnership_applications (created_at desc);
create index if not exists partnership_applications_status_idx on public.partnership_applications (status);