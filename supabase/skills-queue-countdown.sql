begin;
CREATE OR REPLACE FUNCTION public.skills_queue_snapshot(p_event uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare timing jsonb;
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['ref','admin','skills_display']) then raise exception 'Referee or Admin access required.'; end if;
 -- One server deadline for both the manager and restricted public display.
 select jsonb_build_object(
  'automaticCalling',coalesce(a.enabled,false),
  'automaticIntervalSeconds',coalesce(a.interval_seconds,8),
  'nextCallAt',case when a.enabled and exists(select 1 from skills_queue_fields where event_id=p_event and status='available')
    then coalesce((select max(created_at) from skills_queue_activity where event_id=p_event and action='sent')+make_interval(secs=>a.interval_seconds),clock_timestamp()) else null end
 ) into timing from (select 1) seed left join skills_queue_automation a on a.event_id=p_event;
 if public.has_event_role(p_event,array['skills_display']) then
  return jsonb_build_object('serverTime',clock_timestamp(),'fields','[]'::jsonb,'activity','[]'::jsonb,
   'closingNotice',(select jsonb_build_object('closesAt',closes_at,'timeZone',time_zone) from skills_queue_closing_notices where event_id=p_event),
   'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1)) || timing;
 end if;


 if not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;

 return jsonb_build_object('serverTime',clock_timestamp(),'closingNotice',(select jsonb_build_object('closesAt',closes_at,'timeZone',time_zone) from skills_queue_closing_notices where event_id=p_event),'automaticIntervalSeconds',coalesce((select interval_seconds from skills_queue_automation where event_id=p_event),8),'automaticCalling',coalesce((select enabled from skills_queue_automation where event_id=p_event),false),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1),'recentCalls',coalesce((select jsonb_agg(jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) order by id desc) from (select id,field_name,created_at from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 5) calls),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb)) || timing;

end $function$
;
notify pgrst,'reload schema';
commit;
