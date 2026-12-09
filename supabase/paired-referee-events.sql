begin;
-- Keep the existing direct-access checks, including pending setup and NJ restrictions.
do $$declare definition text;begin
 if to_regprocedure('public._refos_direct_event_role(uuid,text[])') is null then
  select pg_get_functiondef('public.has_event_role(uuid,text[])'::regprocedure) into definition;
  execute replace(definition,'FUNCTION public.has_event_role(', 'FUNCTION public._refos_direct_event_role(');
 end if;
end;$$;
revoke all on function public._refos_direct_event_role(uuid,text[]) from public,anon,authenticated;

create table if not exists public.refos_event_pairs(
 event_a uuid primary key references public.events(id) on delete cascade,
 event_b uuid not null unique references public.events(id) on delete cascade,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),check(event_a<event_b)
);
alter table public.refos_event_pairs enable row level security;
revoke all on public.refos_event_pairs from public,anon,authenticated;

-- Derived access never creates a second permanent membership or propagates admin access.
create or replace function public.paired_referee_event_role(p_event uuid)
returns text language sql stable security definer set search_path=public as $$
 select case when m.role='inspection' then 'inspection' else 'ref' end
 from public.refos_event_pairs p
 join public.events target on target.id=p_event and target.archived_at is null
 join public.events source on source.id=case when p.event_a=p_event then p.event_b else p.event_a end and source.archived_at is null
 join public.event_members m on m.event_id=source.id and m.user_id=auth.uid()
 where p_event in(p.event_a,p.event_b) and m.role in('ref','inspection','admin')
 and public._refos_direct_event_role(source.id,array[m.role])
 and public.refos_test_event_allowed(source.id) and public.refos_test_event_allowed(target.id)
 and not exists(select 1 from public.event_admin_setup_pending where event_id in(source.id,target.id))
 and (public.refos_developer_scope()<>'NJ' or public.refos_nj_event(p_event))
 limit 1;
$$;
revoke all on function public.paired_referee_event_role(uuid) from public,anon;
grant execute on function public.paired_referee_event_role(uuid) to authenticated;

create or replace function public.has_event_role(p_event uuid,p_roles text[])
returns boolean language sql stable security definer set search_path=public as $$
 select coalesce(public._refos_direct_event_role(p_event,p_roles),false)
 or coalesce(public.paired_referee_event_role(p_event)=any(p_roles),false);
$$;

create or replace function public.list_paired_referee_events(p_event uuid)
returns table(event_id uuid,event_name text) language sql stable security definer set search_path=public as $$
 select e.id,e.name from public.refos_event_pairs p join public.events e on e.id in(p.event_a,p.event_b)
 where p_event in(p.event_a,p.event_b)
 and public.has_event_role(p_event,array['ref','inspection','admin']) and public.refos_test_event_allowed(p_event)
 and public.refos_test_event_allowed(e.id)
 and not exists(select 1 from public.events where id in(p.event_a,p.event_b) and archived_at is not null)
 and (public.refos_developer_scope()<>'NJ' or public.refos_nj_event(e.id))
 order by e.name;
$$;
revoke all on function public.list_paired_referee_events(uuid) from public,anon;
grant execute on function public.list_paired_referee_events(uuid) to authenticated;

create or replace function public.set_paired_referee_event(p_event uuid,p_partner uuid default null,p_admin_code text default null)
returns void language plpgsql security definer set search_path=public as $$
declare a uuid;b uuid;
begin
 if auth.uid() is null or not public.refos_test_event_allowed(p_event) or not (public._refos_direct_event_role(p_event,array['admin']) or public.refos_is_developer(auth.uid())) then
  raise exception 'Event admin or developer access required' using errcode='42501';
 end if;
 if p_partner=p_event then raise exception 'Choose a different event';end if;
 if public.refos_developer_scope()='NJ' and (not public.refos_nj_event(p_event) or (p_partner is not null and not public.refos_nj_event(p_partner))) then raise exception 'New Jersey events required' using errcode='42501';end if;
 -- Lock both endpoints in a fixed order. One event can belong to only one pair.
 perform id from public.events where id in(p_event,p_partner) order by id for update;
 if p_partner is null then
  delete from public.refos_event_pairs where p_event in(event_a,event_b);return;
 end if;
 if (select count(*) from public.events where id in(p_event,p_partner) and archived_at is null)<>2
 or exists(select 1 from public.event_admin_setup_pending where event_id in(p_event,p_partner))
 or not public.refos_test_event_allowed(p_event) or not public.refos_test_event_allowed(p_partner)
 then raise exception 'Choose two active events with completed setup';end if;
 if public.refos_developer_scope()='NJ' and not(public.refos_nj_event(p_event) and public.refos_nj_event(p_partner)) then
  raise exception 'New Jersey events required' using errcode='42501';end if;
 if not (public.refos_is_developer(auth.uid()) or (public.is_refos_event_developer(p_event) and public.refos_nj_event(p_partner))) and not public._refos_direct_event_role(p_partner,array['admin']) then
  if nullif(trim(p_admin_code),'') is null then raise exception 'Enter the other event admin code to approve pairing' using errcode='42501';end if;
  perform public.claim_event_access(p_partner,p_admin_code);
  if not public._refos_direct_event_role(p_partner,array['admin']) then raise exception 'The other event admin code is required' using errcode='42501';end if;
 end if;
 a:=least(p_event,p_partner);b:=greatest(p_event,p_partner);
 if exists(select 1 from public.refos_event_pairs where event_a=a and event_b=b) then return;end if;
 if exists(select 1 from public.refos_event_pairs where event_a in(a,b) or event_b in(a,b)) then
  raise exception 'One of these events is already paired. Remove its current pairing first';end if;
 insert into public.refos_event_pairs(event_a,event_b,created_by) values(a,b,auth.uid());
end;$$;
revoke all on function public.set_paired_referee_event(uuid,uuid,text) from public,anon;
grant execute on function public.set_paired_referee_event(uuid,uuid,text) to authenticated;
notify pgrst, 'reload schema';
commit;
