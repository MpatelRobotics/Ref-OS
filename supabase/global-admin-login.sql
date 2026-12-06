begin;
alter table public.event_members add column if not exists global_admin boolean not null default false;
create or replace function public.refos_global_admin_guard()
returns trigger language plpgsql as $$
begin
 if coalesce(current_setting('refos.global_admin_claim',true),'')<>'on' then
  if tg_op='INSERT' then new.global_admin:=false;
  else new.global_admin:=old.global_admin and new.global_admin and new.user_id=old.user_id and new.event_id=old.event_id and new.role='admin'; end if;
 end if;
 if new.developer or new.nj_developer then new.global_admin:=false; end if;
 if new.global_admin then new.name:='GLOBAL'; end if;
 return new;
end;$$;
drop trigger if exists refos_global_admin_guard on public.event_members;
create trigger refos_global_admin_guard before insert or update on public.event_members for each row execute function public.refos_global_admin_guard();
create or replace function public.claim_global_admin_access(p_event uuid,p_user uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
 if p_user is null or not exists(select 1 from public.events where id=p_event and archived_at is null) then raise exception 'Event unavailable or archived'; end if;
 if exists(select 1 from public.nj_developer_sessions where user_id=p_user) then
  perform public.clear_nj_developer_scope(p_user);
 end if;
 perform set_config('refos.global_admin_claim','on',true);
 insert into public.event_members(event_id,user_id,role,name,developer,nj_developer,global_admin)
 values(p_event,p_user,'admin','GLOBAL',false,false,true)
 on conflict(event_id,user_id) do update set role='admin',name='GLOBAL',developer=false,nj_developer=false,global_admin=true;
 perform set_config('refos.global_admin_claim','off',true);
end;$$;
revoke all on function public.claim_global_admin_access(uuid,uuid) from public,anon,authenticated;
grant execute on function public.claim_global_admin_access(uuid,uuid) to service_role;
commit;
