begin;
create table if not exists public.nj_developer_sessions(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.nj_developer_sessions enable row level security;
revoke all on public.nj_developer_sessions from public,anon,authenticated;
alter table public.event_members add column if not exists nj_developer boolean not null default false;
create or replace function public.refos_nj_event(p_event uuid)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.list_refos_event_directory_locations() where event_id=p_event
 and upper(trim(country)) in ('US','USA','UNITED STATES','UNITED STATES OF AMERICA') and upper(trim(state)) in ('NJ','NEW JERSEY'));
$$;
create or replace function public.refos_developer_scope()
returns text language sql stable security definer set search_path=public as $$
 select case when exists(select 1 from public.nj_developer_sessions where user_id=auth.uid()) then 'NJ' else '' end;
$$;
grant execute on function public.refos_developer_scope() to authenticated;
create or replace function public.guard_nj_developer_membership()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if exists(select 1 from public.nj_developer_sessions where user_id=new.user_id) and not public.refos_nj_event(new.event_id) then
  raise exception 'This developer account is restricted to New Jersey events.' using errcode='42501';
 end if;
 if coalesce(current_setting('refos.nj_developer_claim',true),'')<>'on' then
  if TG_OP='INSERT' then new.nj_developer=false;
  else new.nj_developer=old.nj_developer and new.nj_developer and new.user_id=old.user_id and new.event_id=old.event_id and new.role='admin'; end if;
 end if;
 return new;
end;$$;
drop trigger if exists guard_nj_developer_membership on public.event_members;
create trigger guard_nj_developer_membership before insert or update on public.event_members for each row execute function public.guard_nj_developer_membership();
create or replace function public.claim_nj_developer_access(p_event uuid,p_user uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
 if p_user is null or not public.refos_nj_event(p_event) then raise exception 'New Jersey event required' using errcode='42501'; end if;
 insert into public.nj_developer_sessions values(p_user) on conflict do nothing;
 delete from public.event_members where user_id=p_user and not public.refos_nj_event(event_id);
 update public.event_members set developer=false where user_id=p_user;
 perform set_config('refos.nj_developer_claim','on',true);
 insert into public.event_members(event_id,user_id,role,name,developer,nj_developer) values(p_event,p_user,'admin','',false,true)
 on conflict(event_id,user_id) do update set role='admin',developer=false,nj_developer=true,name='';
 perform set_config('refos.nj_developer_claim','off',true);
end;$$;
revoke all on function public.claim_nj_developer_access(uuid,uuid) from public,anon,authenticated;
grant execute on function public.claim_nj_developer_access(uuid,uuid) to service_role;
create or replace function public.clear_nj_developer_scope(p_user uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
 delete from public.nj_developer_sessions where user_id=p_user;
 update public.event_members set nj_developer=false where user_id=p_user;
end;$$;
revoke all on function public.clear_nj_developer_scope(uuid) from public,anon,authenticated;
grant execute on function public.clear_nj_developer_scope(uuid) to service_role;
create or replace function public.is_refos_event_developer(p_event uuid)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.event_members where event_id=p_event and user_id=auth.uid() and role='admin'
 and (developer or (nj_developer and public.refos_nj_event(p_event))));
$$;
grant execute on function public.is_refos_event_developer(uuid) to authenticated;
create or replace function public.open_developer_event(p_event uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
 if public.refos_developer_scope()='NJ' then
  if not public.refos_nj_event(p_event) then raise exception 'New Jersey event required' using errcode='42501'; end if;
  if not exists(select 1 from public.event_members where user_id=auth.uid() and role='admin' and nj_developer) then raise exception 'Developer access required' using errcode='42501'; end if;
  perform public.claim_nj_developer_access(p_event,auth.uid());
 else
  if not public.refos_is_developer(auth.uid()) then raise exception 'Developer access required' using errcode='42501'; end if;
  perform public.claim_developer_event_access(p_event,auth.uid());
 end if;
end;$$;
-- Event-scoped developer tools accept the restricted role; global tools still require the full flag.
do $$
declare f record; definition text;
begin
 for f in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname in ('export_refos_developer_event','list_feedback_management','set_feedback_status') loop
  definition=pg_get_functiondef(f.oid);
  definition=regexp_replace(definition,'exists\s*\(select 1 from public.event_members where event_id=p_event and user_id=auth.uid\(\) and role=''admin'' and developer=true\)','public.is_refos_event_developer(p_event)','gi');
  execute definition;
 end loop;
end;$$;
do $$
declare definition text;
begin
 select pg_get_functiondef('public.guard_refos_signature_event()'::regprocedure) into definition;
 execute replace(definition,'public.refos_is_developer(auth.uid())','public.is_refos_event_developer(coalesce(new.event_id,old.event_id))');
end;$$;
create or replace function public.feedback_screenshot_access(p_path text)
returns boolean language sql stable security definer set search_path=public as $$
 select public.refos_is_developer(auth.uid())
 or exists(select 1 from public.feedback_attachments a join public.field_log f on f.id=a.feedback_id
 where a.path=p_path and (a.created_by=auth.uid() or public.is_refos_event_developer(f.event_id)));
$$;
-- Pending admin setup grants the NJ role the same event-local setup access.
do $$
declare definition text;
begin
 select pg_get_functiondef('public.has_event_role(uuid,text[])'::regprocedure) into definition;
 if position('m.nj_developer' in definition)=0 then definition=replace(definition,'m.developer or','(m.developer or m.nj_developer) or'); end if;
 if position('refos_developer_scope' in definition)=0 then definition=replace(definition,'select exists(',
 'select (public.refos_developer_scope()<>''NJ'' or public.refos_nj_event(p_event)) and exists('); end if;
 execute definition;
 select pg_get_functiondef('public.guard_pending_admin_membership()'::regprocedure) into definition;
 if position('new.nj_developer' in definition)=0 then execute replace(definition,'coalesce(new.developer,false)','(coalesce(new.developer,false) or coalesce(new.nj_developer,false))'); end if;
 select pg_get_functiondef('public.claim_developer_event_access(uuid,uuid)'::regprocedure) into definition;
 if position('clear_nj_developer_scope' in definition)=0 then
  execute regexp_replace(definition,'begin','begin perform public.clear_nj_developer_scope(p_user);','i');
 end if;
end;$$;
commit;
