begin;
-- QR inspection creates no event membership and grants no other event access.
create table if not exists public.qr_inspection_profiles (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.events(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 full_name text not null, nickname text not null, phone text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), closed_at timestamptz,
 unique(event_id,user_id)
);
create table if not exists public.qr_inspection_uploads (
 id uuid primary key, event_id uuid not null references public.events(id) on delete cascade,
 team text not null, session_id uuid, path text not null unique, angle text not null,
 profile_id uuid references public.qr_inspection_profiles(id) on delete set null,
 full_name text not null, nickname text not null, created_at timestamptz not null default now()
);
create index if not exists qr_inspection_uploads_team on public.qr_inspection_uploads(event_id,team,created_at);
alter table public.qr_inspection_profiles enable row level security;
alter table public.qr_inspection_uploads enable row level security;
revoke all on public.qr_inspection_profiles,public.qr_inspection_uploads from public,anon,authenticated;
grant all on public.qr_inspection_profiles,public.qr_inspection_uploads to service_role;
grant select on public.qr_inspection_uploads to authenticated;
drop policy if exists "leadership reads QR robot upload credits" on public.qr_inspection_uploads;
create policy "leadership reads QR robot upload credits" on public.qr_inspection_uploads for select to authenticated
using (public.has_event_role(event_id,array['admin']));

-- Only the Edge Function service may commit a validated upload. Audit and team
-- photo reference are saved together; a reset during upload rejects the commit.
create or replace function public.commit_qr_inspection_photo(p_id uuid,p_event uuid,p_team text,p_user uuid,p_session uuid,p_angle text,p_path text,p_generation text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare profile public.qr_inspection_profiles; generation text; expected text; prior public.qr_inspection_uploads; division integer;
begin
 select * into profile from qr_inspection_profiles where event_id=p_event and user_id=p_user and closed_at is null for update;
 if not found then raise exception 'Create your inspection profile before uploading.';end if;
 if not exists(select 1 from events where id=p_event and archived_at is null) then raise exception 'Event unavailable';end if;
 if p_angle is null or (p_angle not in ('front','back','side','top','tag','lexan','other') and p_angle !~ '^elim_d[0-9]+_(front|back|side|top|tag|lexan|other)$') then raise exception 'Invalid robot view';end if;
 if p_session is not null and not exists(select 1 from league_sessions where id=p_session and event_id=p_event and status='active') then raise exception 'The active league session changed. Refresh before uploading.';end if;
 if p_session is null and exists(select 1 from events where id=p_event and event_format='league') then raise exception 'Choose the active league session.';end if;
 if p_angle like 'elim_d%' then
  division:=substring(p_angle from '^elim_d([0-9]+)_')::integer;
  if not exists(select 1 from matches m where m.event_id=p_event and coalesce(m.division_id,0)=division and m.session_id is not distinct from p_session and m.phase in ('r16','qf','sf','final') and (p_team=any(m.red) or p_team=any(m.blue))) then raise exception 'Team has no elimination match in this division.';end if;
 end if;
 expected:=p_event::text||'/team/'||p_team||'/'||case when p_session is null then '' else 's-'||p_session::text||'/' end||p_angle||'-'||p_id::text;
 if p_path not in (expected||'.webp',expected||'.jpg') then raise exception 'Invalid photo path';end if;
 select * into prior from qr_inspection_uploads where id=p_id;
 if found then
  if prior.path=p_path and prior.profile_id=profile.id then return;end if;
  raise exception 'Upload ID already used';
 end if;
 select value->>'version' into generation from event_settings where event_id=p_event and key='robot_photo_generation' for update;
 if coalesce(generation,'0') is distinct from coalesce(p_generation,'0') then raise exception 'Robot pictures were reset. Refresh and try again.';end if;
 if not exists(select 1 from storage.objects where bucket_id='robot-photos' and name=p_path) then raise exception 'Picture upload not found';end if;
 update teams set photo_paths=array_append(coalesce(photo_paths,'{}'::text[]),p_path) where event_id=p_event and number=p_team;
 if not found then raise exception 'Team not found';end if;
 insert into qr_inspection_uploads(id,event_id,team,session_id,path,angle,profile_id,full_name,nickname)
 values(p_id,p_event,p_team,p_session,p_path,p_angle,profile.id,profile.full_name,profile.nickname);
end $$;
revoke all on function public.commit_qr_inspection_photo(uuid,uuid,text,uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.commit_qr_inspection_photo(uuid,uuid,text,uuid,uuid,text,text,text) to service_role;
notify pgrst,'reload schema';
commit;
