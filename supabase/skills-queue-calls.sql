begin;
create or replace function public.skills_queue_snapshot(p_event uuid) returns jsonb
language plpgsql security definer set search_path=public as $$
begin
 if not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 return jsonb_build_object('serverTime',now(),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1),'recentCalls',coalesce((select jsonb_agg(jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) order by id desc) from (select id,field_name,created_at from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 5) calls),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb));
end $$;
create or replace function public.skills_queue_action(p_event uuid,p_field text,p_action text,p_by text,p_team text default '',p_version bigint default null) returns void
language plpgsql security definer set search_path=public as $$
declare f public.skills_queue_fields; k text:=lower(trim(p_field)); who text:=trim(p_by); automatic_call boolean:=p_action='auto_sent'; t text:=upper(trim(coalesce(p_team,'')));
begin
 if auth.uid() is null or not public.has_event_role(p_event,array['ref','admin']) then raise exception 'Referee or Admin access required.'; end if;
 if length(k) not between 1 and 100 or length(who) not between 1 and 150 then raise exception 'Enter a field name and your name.'; end if;

 if automatic_call then p_action:='sent'; end if;
 if p_action='sent' then
   perform pg_advisory_xact_lock(hashtextextended('skills-call:'||p_event::text,0));
   if automatic_call and exists(select 1 from skills_queue_activity where event_id=p_event and action='sent' and created_at>clock_timestamp()-interval '15 seconds') then raise exception 'Wait for the 15-second call interval.'; end if;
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
notify pgrst,'reload schema';
commit;
