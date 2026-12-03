begin;
-- The alias is assigned only after a server-side credential check. It does not
-- grant permissions: existing full Developer membership remains the authority.
create table if not exists public.refos_service_identities(
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.refos_service_identities enable row level security;
revoke all on public.refos_service_identities from public,anon,authenticated;

create or replace function public.set_refos_service_identity(p_user uuid,p_refos boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 if p_refos then insert into public.refos_service_identities values(p_user) on conflict do nothing;
 else delete from public.refos_service_identities where user_id=p_user; end if;
 update public.event_members m set name=case when p_refos then 'REF-OS' else 'Maharshi' end where m.user_id=p_user and m.developer and m.role='admin'
 and exists(select 1 from public.events e where e.id=m.event_id and e.archived_at is null);
end;$$;
revoke all on function public.set_refos_service_identity(uuid,boolean) from public,anon,authenticated;
grant execute on function public.set_refos_service_identity(uuid,boolean) to service_role;

create or replace function public.get_refos_developer_identity()
returns text language sql stable security definer set search_path=public as $$
 select case when exists(select 1 from public.refos_service_identities where user_id=auth.uid()) then 'REF-OS' else 'Maharshi' end;
$$;
revoke all on function public.get_refos_developer_identity() from public,anon;
grant execute on function public.get_refos_developer_identity() to authenticated;

create or replace function public.refos_pin_developer_identity()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.developer and new.role='admin' then
  new.name:=case when exists(select 1 from public.refos_service_identities where user_id=new.user_id) then 'REF-OS' else 'Maharshi' end;
 end if;
 return new;
end;$$;
revoke all on function public.refos_pin_developer_identity() from public,anon,authenticated;
drop trigger if exists zz_refos_pin_developer_identity on public.event_members;
create trigger zz_refos_pin_developer_identity before insert or update on public.event_members for each row execute function public.refos_pin_developer_identity();
commit;
