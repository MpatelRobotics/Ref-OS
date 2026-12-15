begin;
create table if not exists public.emcee_team_stats_cache(
 event_id uuid not null references public.events(id) on delete cascade,
 number text not null,event_code text not null,data jsonb not null,
 updated_at timestamptz not null default now(),primary key(event_id,number)
);
alter table public.emcee_team_stats_cache enable row level security;
revoke all on public.emcee_team_stats_cache from public,anon,authenticated;
grant all on public.emcee_team_stats_cache to service_role;
notify pgrst,'reload schema';
commit;
