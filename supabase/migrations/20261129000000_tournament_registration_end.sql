alter table public.tournaments
  add column if not exists registration_end timestamptz;

comment on column public.tournaments.registration_end is
  'Local tournament registration closing instant stored as timestamptz. When reached, public status becomes UPCOMING until event_date.';
