begin;
create or replace function public.paired_referee_event_role(p_event uuid)
returns text language sql stable security definer set search_path=public as $$
 select case when m.role='inspection' then 'inspection' else 'ref' end
 from public.refos_event_pairs p
 join public.events target on target.id=p_event and target.archived_at is null
 join public.events source on source.id=case when p.event_a=p_event then p.event_b else p.event_a end and source.archived_at is null
 join public.event_members m on m.event_id=source.id and m.user_id=auth.uid()
 where not exists(select 1 from public.event_members limited where limited.event_id=p_event and limited.user_id=auth.uid() and limited.role='skills_display') and p_event in(p.event_a,p.event_b) and m.role in('ref','inspection','admin','division_manager')
 and public._refos_direct_event_role(source.id,array[m.role])
 and public.refos_test_event_allowed(source.id) and public.refos_test_event_allowed(target.id)
 and not exists(select 1 from public.event_admin_setup_pending where event_id in(source.id,target.id))
 and (public.refos_developer_scope()<>'NJ' or public.refos_nj_event(p_event))
 limit 1;
$$;

-- Event-specific credentials. Display devices never inherit volunteer permissions.
alter table public.event_access_credentials drop constraint if exists event_access_credentials_role_check;
alter table public.event_access_credentials add constraint event_access_credentials_role_check check(role in ('ref','judge','emcee','inspection','admin','division_manager','skills_display'));
create or replace function public.has_event_role(p_event uuid,p_roles text[]) returns boolean
language sql stable security definer set search_path=public as $$
 select case when exists(select 1 from public.event_members where event_id=p_event and user_id=auth.uid() and role='skills_display')
 then 'skills_display'=any(p_roles) and coalesce(public._refos_direct_event_role(p_event,array['skills_display']),false)
 else coalesce(public._refos_direct_event_role(p_event,case when 'ref'=any(p_roles) then array_append(p_roles,'division_manager') else p_roles end),false)
 or coalesce(public.paired_referee_event_role(p_event)=any(p_roles),false) end;
$$;
CREATE OR REPLACE FUNCTION public.get_event_access_status(p_event uuid)
 RETURNS TABLE(role_name text, enabled boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select wanted.role_name,coalesce(bool_or(c.enabled),false) from (values ('admin'),('ref'),('judge'),('inspection'),('emcee'),('division_manager'),('skills_display')) wanted(role_name) left join public.event_access_credentials c on c.event_id=p_event and c.role=wanted.role_name where exists(select 1 from public.event_members m where m.event_id=p_event and m.user_id=auth.uid() and m.role='admin') group by wanted.role_name order by wanted.role_name; $function$
;
CREATE OR REPLACE FUNCTION public.set_event_role_code(p_event uuid, p_role text, p_credential text, p_enabled boolean DEFAULT true)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ declare v_code text:=upper(trim(coalesce(p_credential,''))); v_name text; begin if not exists(select 1 from public.event_members m where m.event_id=p_event and m.user_id=auth.uid() and m.role='admin') then raise exception 'Admin access required'; end if; if p_role not in ('ref','judge','emcee','inspection','admin','division_manager','skills_display') then raise exception 'Unsupported event role'; end if; v_name:=case p_role when 'admin' then 'admin_keypad' else p_role||'_code' end; if not p_enabled then if p_role='admin' then raise exception 'Admin access cannot be disabled'; end if; update public.event_access_credentials set enabled=false,updated_at=now() where event_id=p_event and role=p_role; return; end if; if v_code !~ '^[0-9][A-Z][0-9][0-9]$' then raise exception 'Code must be number, letter A-Z, number, number'; end if; if exists(select 1 from public.event_access_credentials where event_id=p_event and enabled and role<>p_role and credential_hash=encode(extensions.digest(v_code,'sha256'::text),'hex')) then raise exception 'This code is already assigned to another event role. Choose a different code.';end if; insert into public.event_access_credentials(event_id,credential_name,role,credential_hash,enabled) values(p_event,v_name,p_role,encode(extensions.digest(v_code,'sha256'::text),'hex'),true) on conflict(event_id,credential_name) do update set role=excluded.role,credential_hash=excluded.credential_hash,enabled=true,updated_at=now(); end; $function$
;
CREATE OR REPLACE FUNCTION public.set_event_access_credential(p_event uuid, p_name text, p_role text, p_hash text, p_enabled boolean DEFAULT true)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$

begin

  if not public.has_event_role(p_event,array['admin']) then raise exception 'Admin role required'; end if;

  if p_role not in ('ref','judge','emcee','inspection','admin','division_manager','skills_display') then raise exception 'Invalid role'; end if;

  if p_enabled and exists(select 1 from public.event_access_credentials where event_id=p_event and enabled and role<>p_role and credential_hash=p_hash) then raise exception 'This code is already assigned to another event role. Choose a different code.';end if;
  insert into public.event_access_credentials(event_id,credential_name,role,credential_hash,enabled,updated_at)

  values(p_event,p_name,p_role,p_hash,p_enabled,now())

  on conflict(event_id,credential_name)

  do update set role=excluded.role,credential_hash=excluded.credential_hash,enabled=excluded.enabled,updated_at=now();

end;

$function$
;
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

 return jsonb_build_object('serverTime',now(),'closingNotice',(select jsonb_build_object('closesAt',closes_at,'timeZone',time_zone) from skills_queue_closing_notices where event_id=p_event),'automaticCalling',coalesce((select enabled from skills_queue_automation where event_id=p_event),false),'fields',coalesce((select jsonb_agg((to_jsonb(f)-'owner_id'-'assigned_user_id')||jsonb_build_object('assigned_user_id',case when public.has_event_role(p_event,array['admin']) then assigned_user_id else null end) order by available_since nulls last,field_name) from skills_queue_fields f where event_id=p_event),'[]'::jsonb),'lastCall',(select jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 1),'recentCalls',coalesce((select jsonb_agg(jsonb_build_object('id',id,'field_name',field_name,'created_at',created_at) order by id desc) from (select id,field_name,created_at from skills_queue_activity where event_id=p_event and action='sent' order by id desc limit 5) calls),'[]'::jsonb),'activity',coalesce((select jsonb_agg(to_jsonb(a) order by id desc) from (select * from skills_queue_activity where event_id=p_event order by id desc limit 30) a),'[]'::jsonb));

end $function$
;
create or replace function public.submit_judge_field_note(p_id uuid,p_event uuid,p_team text,p_submitter text,p_sentiment text,p_note text,p_match_ref text default null,p_session uuid default null,p_division integer default 0,p_context text default 'match')
returns uuid language plpgsql security definer set search_path=public as $$
declare existing public.judge_field_notes;
begin
 if auth.uid() is null or not coalesce(public.has_event_role(p_event,array['ref','judge','admin','inspection','emcee']),false) then raise exception 'Volunteer access required' using errcode='42501'; end if;
 if not exists(select 1 from public.events where id=p_event and archived_at is null) then raise exception 'Event unavailable or archived'; end if;
 p_team:=upper(trim(p_team));p_submitter:=trim(p_submitter);p_note:=trim(p_note);p_match_ref:=nullif(trim(p_match_ref),'');
 if p_context is null or p_context not in ('match','non_match','skills') then raise exception 'Choose Match, Non-match or Skills'; end if;
 if p_context='non_match' then p_match_ref:=null; end if;
 if p_id is null or coalesce(length(p_team),0) not between 1 and 20 or coalesce(length(p_submitter),0) not between 1 and 120 or coalesce(length(p_note),0) not between 1 and 8000 or p_sentiment is null or p_sentiment not in ('positive','negative') or coalesce(length(p_match_ref),0)>80 or p_division is null or p_division<0 then raise exception 'Complete team, submitter, positive or negative, and notes'; end if;
 if not exists(select 1 from public.teams where event_id=p_event and upper(number)=p_team) then raise exception 'Team is not part of this event'; end if;
 if p_session is not null and not exists(select 1 from public.league_sessions where id=p_session and event_id=p_event) then raise exception 'Session belongs to another event'; end if;
 insert into public.judge_field_notes(id,event_id,session_id,division_id,team,submitted_by,created_by,match_ref,context_type,sentiment,note)
 values(p_id,p_event,p_session,p_division,p_team,p_submitter,auth.uid(),p_match_ref,p_context,p_sentiment,p_note) on conflict(id) do nothing;
 select * into existing from public.judge_field_notes where id=p_id;
 if existing.event_id<>p_event or existing.created_by is distinct from auth.uid() or existing.team<>p_team or existing.session_id is distinct from p_session or existing.division_id<>p_division or existing.submitted_by<>p_submitter or existing.match_ref is distinct from p_match_ref or existing.context_type<>p_context or existing.sentiment<>p_sentiment or existing.note<>p_note then raise exception 'This submission was already saved with different details. Close the form to start a new note.'; end if;
 return p_id;
end;$$;

drop policy if exists "display reads event metadata" on public.events;
create policy "display reads event metadata" on public.events for select to authenticated using(public.has_event_role(id,array['skills_display']));
drop policy if exists "inspection reads nominations" on public.nominations;
create policy "inspection reads nominations" on public.nominations for select to authenticated using(public.has_event_role(event_id,array['inspection']));
drop policy if exists "inspection submits nominations" on public.nominations;
create policy "inspection submits nominations" on public.nominations for insert to authenticated with check(public.has_event_role(event_id,array['inspection']));
notify pgrst,'reload schema';


-- All synthetic users, events and permission changes are rolled back.
do $$
declare e uuid:=gen_random_uuid();u uuid:=gen_random_uuid();board jsonb;r text;
begin
 insert into auth.users(id) values(u);
 perform set_config('request.jwt.claim.sub',u::text,true);
 insert into public.events(id,name,join_code,created_by) values(e,'Volunteer role permission test',gen_random_uuid()::text,u);
 insert into public.event_members(event_id,user_id,role) values(e,u,'admin') on conflict(event_id,user_id) do update set role='admin';
 perform public.set_event_role_code(e,'skills_display','8S81');
 perform public.set_event_role_code(e,'division_manager','8D81');
 perform public.claim_event_access(e,'8S81');
 if not public.has_event_role(e,array['skills_display']) or public.has_event_role(e,array['ref','admin','judge','emcee','inspection']) then raise exception 'Display permission isolation failed';end if;
 board:=public.skills_queue_snapshot(e);
 if board->'fields'<>'[]'::jsonb or board->'activity'<>'[]'::jsonb or board?'recentCalls' then raise exception 'Display exposed volunteer records';end if;
 begin perform public.skills_queue_set_automatic(e,true,'Test');raise exception 'Display could start automatic calls';exception when others then if SQLERRM='Display could start automatic calls' then raise;end if;end;
 begin perform public.skills_queue_action(e,'1','available','Test','',0);raise exception 'Display could modify fields';exception when others then if SQLERRM='Display could modify fields' then raise;end if;end;
 perform public.claim_event_access(e,'8D81');
 if not public.has_event_role(e,array['ref']) or public.has_event_role(e,array['admin','judge']) then raise exception 'Division manager permissions failed';end if;
 insert into public.teams(event_id,number,name) values(e,'123A','Test team');
 foreach r in array array['ref','judge','inspection','emcee','division_manager','admin'] loop
  update public.event_members set role=r where event_id=e and user_id=u;
  perform public.submit_judge_field_note(gen_random_uuid(),e,'123A','Test volunteer','positive','Permission verification',null,null,0,'non_match');
  execute 'set local role authenticated';
  insert into public.nominations(id,event_id,award,team,reason,nominated_by,nominated_role) values(gen_random_uuid(),e,'sportsmanship','123A','Permission check','Test volunteer',r) on conflict(id) do update set reason=excluded.reason;
  if r='division_manager' then
   insert into public.violations(event_id,team,type,code,logged_by,logged_by_user) values(e,'123A','minor','SG1','Test manager',u);
  end if;
  if r not in ('judge','admin') and exists(select 1 from public.judge_field_notes where event_id=e) then raise exception 'Volunteer could read private judge notes';end if;
  execute 'reset role';
 end loop;
 update public.event_members set role='skills_display' where event_id=e and user_id=u;
 begin perform public.submit_judge_field_note(gen_random_uuid(),e,'123A','Display','positive','Must not save',null,null,0,'non_match');raise exception 'Display could submit a judge note';exception when insufficient_privilege then null;end;
 perform set_config('refos.test.event',e::text,true);
end $$;
set local role authenticated;
do $$declare e uuid:=current_setting('refos.test.event')::uuid;n int;begin
 select count(*) into n from public.teams where event_id=e;if n<>0 then raise exception 'Display could read teams';end if;
 select count(*) into n from public.judge_field_notes where event_id=e;if n<>0 then raise exception 'Display could read private notes';end if;
 select count(*) into n from public.nominations where event_id=e;if n<>0 then raise exception 'Display could read nominations';end if;
end $$;
reset role;
rollback;
