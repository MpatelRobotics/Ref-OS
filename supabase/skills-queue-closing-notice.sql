begin;
create table if not exists public.skills_queue_closing_notices (
 event_id uuid primary key references public.events(id) on delete cascade,
 closes_at timestamptz not null,
 time_zone text not null default 'UTC',
 updated_by uuid,
 updated_at timestamptz not null default now()
);
alter table public.skills_queue_closing_notices enable row level security;
revoke all on public.skills_queue_closing_notices from public,anon,authenticated;
create or replace function public.skills_queue_set_closing(p_event uuid,p_closes_at timestamptz,p_time_zone text default 'UTC') returns void
language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['admin']) then raise exception 'Admin access required.'; end if;
 if p_closes_at is null then delete from skills_queue_closing_notices where event_id=p_event;return;end if;
 if not isfinite(p_closes_at) then raise exception 'Choose a valid closing time.'; end if;
 if not exists(select 1 from pg_timezone_names where name=p_time_zone) then raise exception 'Choose a valid event time zone.'; end if;
 insert into skills_queue_closing_notices(event_id,closes_at,time_zone,updated_by) values(p_event,p_closes_at,p_time_zone,auth.uid()) on conflict(event_id) do update set closes_at=excluded.closes_at,time_zone=excluded.time_zone,updated_by=excluded.updated_by,updated_at=now();
end $$;
revoke all on function public.skills_queue_set_closing(uuid,timestamptz,text) from public,anon;
grant execute on function public.skills_queue_set_closing(uuid,timestamptz,text) to authenticated;
create or replace function public.skills_queue_snapshot(p_event uuid) returns jsonb
language plpgsql security definer set search_path=public as $$
begin
 if not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 return jsonb_build_object('serverTime',now(),'closingNotice',(select jsonb_build_object('closesAt',closes_at,'timeZone',time_zone) from skills_queue_closing_notices where event_id=p_event),'automaticCalling',coalesce((select enabled from skills_queue_automation where event_id=p_event),false),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1),'recentCalls',coalesce((select jsonb_agg(jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) order by id desc) from (select id,field_name,created_at from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 5) calls),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb));
end $$;
notify pgrst,'reload schema';
commit;
