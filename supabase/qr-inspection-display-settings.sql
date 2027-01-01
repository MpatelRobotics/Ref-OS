begin;
-- Settings use the existing robot_photo_requirements event setting.
-- This service-only helper grants no event membership or general operations access.
create or replace function public.save_qr_inspection_reference(p_event uuid,p_team text,p_user uuid,p_session uuid,p_zip boolean,p_multi boolean,p_version integer)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare profile public.qr_inspection_profiles; prior public.event_operations; saved public.event_operations; settings jsonb; flags jsonb;
begin
 if p_zip is null or p_multi is null or p_version is null or p_version<0 then raise exception 'Invalid configuration options';end if;
 select * into profile from qr_inspection_profiles where event_id=p_event and user_id=p_user and closed_at is null for update;
 if not found then raise exception 'Create your inspection profile first';end if;
 if not exists(select 1 from events where id=p_event and archived_at is null) or not exists(select 1 from teams where event_id=p_event and number=p_team) then raise exception 'Team or event unavailable';end if;
 if exists(select 1 from events where id=p_event and event_format='league') then
  if p_session is null or not exists(select 1 from league_sessions where id=p_session and event_id=p_event and status='active') then raise exception 'Choose the active league session';end if;
 elsif p_session is not null then raise exception 'Invalid league session';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_event::text||p_team||coalesce(p_session::text,''),0));
 select * into prior from event_operations where event_id=p_event and session_id is not distinct from p_session and division_id=0 and kind='robot-change' and payload->>'recordType'='robot-reference' and payload->>'team'=p_team for update;
 if coalesce(prior.version,0)<>p_version then raise exception 'Configuration notes changed. Refresh before trying again';end if;
 select value into settings from event_settings where event_id=p_event and key='robot_photo_requirements';
 if settings->>'showZipTie'='false' and p_zip<>coalesce((prior.payload->>'zipTieWall')::boolean,false) then raise exception 'Zip tie control is hidden by event leadership';end if;
 if settings->>'showConfigurations'='false' and p_multi<>coalesce((prior.payload->>'multiConfiguration')::boolean,false) then raise exception 'Configuration control is hidden by event leadership';end if;
 flags=coalesce(prior.payload,'{}'::jsonb)||jsonb_build_object('recordType','robot-reference','team',p_team,'status','open','note','Robot starting position and configuration reference','owner',profile.full_name,'zipTieWall',p_zip,'multiConfiguration',p_multi);
 if prior.id is null then
  insert into event_operations(event_id,session_id,division_id,kind,payload,created_by) values(p_event,p_session,0,'robot-change',flags,p_user) returning * into saved;
 else
  update event_operations set payload=flags,version=version+1,updated_at=now() where id=prior.id returning * into saved;
 end if;
 return jsonb_build_object('id',saved.id,'version',saved.version,'payload',jsonb_build_object('zipTieWall',p_zip,'multiConfiguration',p_multi));
end $$;
revoke all on function public.save_qr_inspection_reference(uuid,text,uuid,uuid,boolean,boolean,integer) from public,anon,authenticated;
grant execute on function public.save_qr_inspection_reference(uuid,text,uuid,uuid,boolean,boolean,integer) to service_role;
commit;
