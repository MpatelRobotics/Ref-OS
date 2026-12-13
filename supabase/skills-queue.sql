begin;
create table if not exists public.skills_queue_fields (
 event_id uuid not null references public.events(id) on delete cascade,
 field_key text not null, field_name text not null,
 owner_id uuid, referee text not null default '',
 status text not null default 'closed' check(status in ('closed','busy','available','sent')),
 team text not null default '', available_since timestamptz,
 heartbeat timestamptz not null default now(), version bigint not null default 0,
 primary key(event_id,field_key)
);
alter table public.skills_queue_fields add column if not exists assigned_user_id uuid;
alter table public.skills_queue_fields add column if not exists assigned_referee text not null default '';
drop index if exists public.skills_queue_one_field_per_ref;
update public.skills_queue_fields set owner_id=null,status=case when status='sent' then 'busy' else status end;
create table if not exists public.skills_queue_activity (
 id bigint generated always as identity primary key,
 event_id uuid not null references public.events(id) on delete cascade,
 field_name text not null, action text not null, team text not null default '',
 submitted_by text not null, created_at timestamptz not null default now()
);
create index if not exists skills_queue_activity_event on public.skills_queue_activity(event_id,id desc);
alter table public.skills_queue_fields enable row level security;
alter table public.skills_queue_activity enable row level security;
revoke all on public.skills_queue_fields,public.skills_queue_activity from public,anon,authenticated;
create or replace function public.skills_queue_snapshot(p_event uuid) returns jsonb
language plpgsql security definer set search_path=public as $$
begin
 if not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 return jsonb_build_object('serverTime',now(),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb));
end $$;
create or replace function public.skills_queue_action(p_event uuid,p_field text,p_action text,p_by text,p_team text default '',p_version bigint default null) returns void
language plpgsql security definer set search_path=public as $$
declare f public.skills_queue_fields; k text:=lower(trim(p_field)); who text:=trim(p_by); t text:=upper(trim(coalesce(p_team,'')));
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 if length(k) not between 1 and 100 or length(who) not between 1 and 150 then raise exception 'Enter a field name and your name.'; end if;

 select * into f from skills_queue_fields where event_id=p_event and field_key=k for update;
 if not found then raise exception 'Field no longer exists. Refresh the board.'; end if;
  if p_version is null or p_version<>f.version then raise exception 'This field changed. Refresh before trying again.'; end if;
  if p_action='remove' then
   if not public.has_event_role(p_event,array['admin']) then raise exception 'Admin access required.'; end if;
   delete from skills_queue_fields where event_id=p_event and field_key=k;
  elsif p_action in ('available','busy','release') then
   if p_action='release' and not public.has_event_role(p_event,array['admin']) then raise exception 'Admin access required.'; end if;
   update skills_queue_fields set status=case p_action when 'available' then 'available' when 'busy' then 'busy' else 'closed' end,
    owner_id=case when p_action='release' then null else owner_id end,
    referee=case when p_action='release' then '' else referee end,team='',
    available_since=case when p_action='available' then now() else null end,heartbeat=now(),version=version+1
   where event_id=p_event and field_key=k;
  elsif p_action in ('sent','not_sent') then
   if f.status<>'available' then raise exception 'This field is no longer available. Refresh the board.'; end if;
   if p_action='sent' and t !~ '^[A-Z0-9][A-Z0-9-]{0,29}$' then raise exception 'Enter the team number being sent.'; end if;
   update skills_queue_fields set status=case when p_action='sent' then 'busy' else status end,team=case when p_action='sent' then t else '' end,version=version+1 where event_id=p_event and field_key=k;
  else raise exception 'Unknown queue action.';
  end if;
 insert into skills_queue_activity(event_id,field_name,action,team,submitted_by) values(p_event,f.field_name,p_action,case when p_action='sent' then t else f.team end,who);
end $$;
revoke all on function public.skills_queue_snapshot(uuid),public.skills_queue_action(uuid,text,text,text,text,bigint) from public,anon;
grant execute on function public.skills_queue_snapshot(uuid),public.skills_queue_action(uuid,text,text,text,text,bigint) to authenticated;
create or replace function public.skills_queue_configure(p_event uuid,p_field text,p_by text,p_ref uuid default null,p_version bigint default null) returns void
language plpgsql security definer set search_path=public as $$
declare f public.skills_queue_fields; k text:=lower(trim(p_field)); ref_name text:='';
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['admin']) then raise exception 'Admin access required.'; end if;
 if length(k) not between 1 and 100 or length(trim(p_by)) not between 1 and 150 then raise exception 'Enter a field name and your name.'; end if;
 if p_ref is not null then
  select coalesce(nullif(trim(name),''),'Referee') into ref_name from event_members where event_id=p_event and user_id=p_ref and role in ('ref','admin');
  if not found then raise exception 'Choose a signed-in referee from this event.'; end if;
 end if;
 if p_version is null then
  insert into skills_queue_fields(event_id,field_key,field_name,assigned_user_id,assigned_referee) values(p_event,k,trim(p_field),p_ref,ref_name) on conflict do nothing;
  if not found then raise exception 'A field with this name already exists.'; end if;
 else
  select * into f from skills_queue_fields where event_id=p_event and field_key=k for update;
  if not found or f.version<>p_version then raise exception 'This field changed. Refresh before trying again.'; end if;

  update skills_queue_fields set assigned_user_id=p_ref,assigned_referee=ref_name,version=version+1 where event_id=p_event and field_key=k;
 end if;
 insert into skills_queue_activity(event_id,field_name,action,submitted_by) values(p_event,trim(p_field),'configured',trim(p_by));
end $$;
revoke all on function public.skills_queue_configure(uuid,text,text,uuid,bigint) from public,anon;
grant execute on function public.skills_queue_configure(uuid,text,text,uuid,bigint) to authenticated;
notify pgrst,'reload schema';
commit;
