begin;
-- No storage bucket, paid service, secret, or photo mutations are needed.
create table if not exists public.robot_rough_models(
 event_id uuid not null,
 team text not null,
 config jsonb not null,
 updated_at timestamptz not null default now(),
 primary key(event_id,team),
 foreign key(event_id,team) references public.teams(event_id,number) on delete cascade,
 constraint robot_rough_models_config_check check(
  case when jsonb_typeof(config)='object' and config->>'version'='1' and jsonb_typeof(config->'parts')='array'
  then jsonb_array_length(config->'parts')<=40 and octet_length(config::text)<=65536
  else false end
 )
);
alter table public.robot_rough_models enable row level security;
revoke all on public.robot_rough_models from public,anon;
grant select,insert,update on public.robot_rough_models to authenticated;
drop policy if exists "volunteers read rough models" on public.robot_rough_models;
create policy "volunteers read rough models" on public.robot_rough_models for select to authenticated
 using(public.has_event_role(event_id,array['admin','ref','inspection','emcee','judge']));
drop policy if exists "staff create rough models" on public.robot_rough_models;
create policy "staff create rough models" on public.robot_rough_models for insert to authenticated
 with check(public.has_event_role(event_id,array['admin','ref','inspection']));
drop policy if exists "staff edit rough models" on public.robot_rough_models;
create policy "staff edit rough models" on public.robot_rough_models for update to authenticated
 using(public.has_event_role(event_id,array['admin','ref','inspection']))
 with check(public.has_event_role(event_id,array['admin','ref','inspection']));
-- Division Managers inherit 'ref' through the existing has_event_role function.
commit;
