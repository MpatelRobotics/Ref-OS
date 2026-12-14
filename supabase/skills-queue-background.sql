begin;
create extension if not exists pg_cron with schema pg_catalog;
create table if not exists public.skills_queue_automation (
 event_id uuid primary key references public.events(id) on delete cascade,
 enabled boolean not null default false,
 enabled_by uuid,
 submitted_by text not null default '',
 updated_at timestamptz not null default now()
);
alter table public.skills_queue_automation enable row level security;
revoke all on public.skills_queue_automation from public,anon,authenticated;

-- A job runs only for an event whose staff explicitly enabled calling.
create or replace function public.skills_queue_call_ready(p_event uuid) returns void
language plpgsql security definer set search_path=public as $$
declare f public.skills_queue_fields; controller public.skills_queue_automation; queue_job_name text:='refos-skills:'||p_event::text;
begin
 perform pg_advisory_xact_lock(hashtextextended('skills-call:'||p_event::text,0));
 select * into controller from skills_queue_automation where event_id=p_event;
 if not found or not controller.enabled then
   if exists(select 1 from cron.job where jobname=queue_job_name) then perform cron.unschedule(queue_job_name); end if;
   return;
 end if;
 if not exists(select 1 from events where id=p_event and archived_at is null) then
   update skills_queue_automation set enabled=false,updated_at=now() where event_id=p_event;
   if exists(select 1 from cron.job where jobname=queue_job_name) then perform cron.unschedule(queue_job_name); end if;
   return;
 end if;
 if exists(select 1 from skills_queue_activity where event_id=p_event and action='sent' and created_at>clock_timestamp()-interval '15 seconds') then return; end if;
 select * into f from skills_queue_fields where event_id=p_event and status='available' order by available_since nulls last,field_name limit 1 for update;
 if not found then return; end if;
 update skills_queue_fields set status='busy',team='',available_since=null,heartbeat=now(),version=version+1 where event_id=p_event and field_key=f.field_key;
 insert into skills_queue_activity(event_id,field_name,action,team,submitted_by) values(p_event,f.field_name,'sent','',controller.submitted_by);
end $$;
revoke all on function public.skills_queue_call_ready(uuid) from public,anon,authenticated;

create or replace function public.skills_queue_set_automatic(p_event uuid,p_enabled boolean,p_by text) returns void
language plpgsql security definer set search_path=public as $$
declare queue_job_name text:='refos-skills:'||p_event::text;
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 if p_enabled is null or length(trim(p_by)) not between 1 and 150 then raise exception 'Enter your name.'; end if;
 if p_enabled and not exists(select 1 from events where id=p_event and archived_at is null) then raise exception 'This event is archived or unavailable.'; end if;
 perform pg_advisory_xact_lock(hashtextextended('skills-call:'||p_event::text,0));
 insert into skills_queue_automation(event_id,enabled,enabled_by,submitted_by) values(p_event,p_enabled,auth.uid(),trim(p_by)) on conflict(event_id) do update set enabled=excluded.enabled,enabled_by=excluded.enabled_by,submitted_by=excluded.submitted_by,updated_at=now();
 if p_enabled then
   perform cron.schedule(queue_job_name,'15 seconds',format('select public.skills_queue_call_ready(%L::uuid);',p_event));
   perform skills_queue_call_ready(p_event);
 elsif exists(select 1 from cron.job where jobname=queue_job_name) then
   perform cron.unschedule(queue_job_name);
 end if;
end $$;
revoke all on function public.skills_queue_set_automatic(uuid,boolean,text) from public,anon;
grant execute on function public.skills_queue_set_automatic(uuid,boolean,text) to authenticated;
create or replace function public.skills_queue_snapshot(p_event uuid) returns jsonb
language plpgsql security definer set search_path=public as $$
begin
 if not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 return jsonb_build_object('serverTime',now(),'automaticCalling',coalesce((select enabled from skills_queue_automation where event_id=p_event),false),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1),'recentCalls',coalesce((select jsonb_agg(jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) order by id desc) from (select id,field_name,created_at from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 5) calls),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb));
end $$;
notify pgrst,'reload schema';
commit;
