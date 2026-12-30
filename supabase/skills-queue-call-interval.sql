begin;
-- Existing events retain eight seconds until leadership saves another interval.
alter table public.skills_queue_automation add column if not exists interval_seconds integer not null default 8;
do $$ begin
 if not exists(select 1 from pg_constraint where conrelid='public.skills_queue_automation'::regclass and conname='skills_queue_interval_range') then
  alter table public.skills_queue_automation add constraint skills_queue_interval_range check(interval_seconds between 3 and 300);
 end if;
end $$;
create or replace function public.skills_queue_set_interval(p_event uuid,p_seconds integer) returns void
language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['admin']) then raise exception 'Admin access required.'; end if;
 if p_seconds is null or p_seconds not between 3 and 300 then raise exception 'Choose a whole number of seconds from 3 to 300.'; end if;
 if not exists(select 1 from events where id=p_event and archived_at is null) then raise exception 'This event is archived or unavailable.'; end if;
 perform pg_advisory_xact_lock(hashtextextended('skills-call:'||p_event::text,0));
 insert into skills_queue_automation(event_id,interval_seconds) values(p_event,p_seconds)
 on conflict(event_id) do update set interval_seconds=excluded.interval_seconds,updated_at=now();
 -- Keep the existing enabled state and calling operator. The next due call uses the new interval.
 if exists(select 1 from skills_queue_automation where event_id=p_event and enabled) then
  perform cron.schedule('refos-skills:'||p_event::text,'1 second',format('select public.skills_queue_call_ready(%L::uuid);',p_event));
 end if;
end $$;
revoke all on function public.skills_queue_set_interval(uuid,integer) from public,anon;
grant execute on function public.skills_queue_set_interval(uuid,integer) to authenticated;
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
 if exists(select 1 from skills_queue_activity where event_id=p_event and action='sent' and created_at>clock_timestamp()-make_interval(secs => controller.interval_seconds)) then return; end if;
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
   perform cron.schedule(queue_job_name,'1 second',format('select public.skills_queue_call_ready(%L::uuid);',p_event));
   perform skills_queue_call_ready(p_event);
 elsif exists(select 1 from cron.job where jobname=queue_job_name) then
   perform cron.unschedule(queue_job_name);
 end if;
end $$;
revoke all on function public.skills_queue_set_automatic(uuid,boolean,text) from public,anon;
grant execute on function public.skills_queue_set_automatic(uuid,boolean,text) to authenticated;
create or replace function public.skills_queue_action(p_event uuid,p_field text,p_action text,p_by text,p_team text default '',p_version bigint default null) returns void
language plpgsql security definer set search_path=public as $$
declare f public.skills_queue_fields; k text:=lower(trim(p_field)); who text:=trim(p_by); automatic_call boolean:=p_action='auto_sent'; t text:=upper(trim(coalesce(p_team,'')));
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 if length(k) not between 1 and 100 or length(who) not between 1 and 150 then raise exception 'Enter a field name and your name.'; end if;

 if automatic_call then p_action:='sent'; end if;
 if p_action='sent' then
   perform pg_advisory_xact_lock(hashtextextended('skills-call:'||p_event::text,0));
   if automatic_call and exists(select 1 from skills_queue_activity where event_id=p_event and action='sent' and created_at>clock_timestamp()-make_interval(secs => coalesce((select interval_seconds from skills_queue_automation where event_id=p_event),8))) then raise exception 'Wait for the configured call interval.'; end if;
 end if;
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
   if p_action='sent' and t<>'' and t !~ '^[A-Z0-9][A-Z0-9-]{0,29}$' then raise exception 'Invalid team number.'; end if;
   update skills_queue_fields set status=case when p_action='sent' then 'busy' else status end,team=case when p_action='sent' then t else '' end,version=version+1 where event_id=p_event and field_key=k;
  else raise exception 'Unknown queue action.';
  end if;
 insert into skills_queue_activity(event_id,field_name,action,team,submitted_by) values(p_event,f.field_name,p_action,case when p_action='sent' then t else f.team end,who);
end $$;
CREATE OR REPLACE FUNCTION public.skills_queue_snapshot(p_event uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$

begin
 if public.has_event_role(p_event,array['skills_display']) then
  return jsonb_build_object('serverTime',now(),'fields','[]'::jsonb,'activity','[]'::jsonb,
   'closingNotice',(select jsonb_build_object('closesAt',closes_at,'timeZone',time_zone) from skills_queue_closing_notices where event_id=p_event),
   'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1));
 end if;


 if not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;

 return jsonb_build_object('serverTime',now(),'closingNotice',(select jsonb_build_object('closesAt',closes_at,'timeZone',time_zone) from skills_queue_closing_notices where event_id=p_event),'automaticIntervalSeconds',coalesce((select interval_seconds from skills_queue_automation where event_id=p_event),8),'automaticCalling',coalesce((select enabled from skills_queue_automation where event_id=p_event),false),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1),'recentCalls',coalesce((select jsonb_agg(jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) order by id desc) from (select id,field_name,created_at from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 5) calls),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb));

end $function$
;
do $$ declare controller record; begin
 for controller in select event_id from public.skills_queue_automation where enabled loop
  perform cron.schedule('refos-skills:'||controller.event_id::text,'1 second',format('select public.skills_queue_call_ready(%L::uuid);',controller.event_id));
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
