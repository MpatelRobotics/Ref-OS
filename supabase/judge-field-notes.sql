begin;
-- Separate from the shared field log: referees can submit but cannot read notes.
create table if not exists public.judge_field_notes(
 id uuid primary key,event_id uuid not null references public.events(id) on delete cascade,
 session_id uuid references public.league_sessions(id) on delete cascade,
 division_id integer not null default 0 check(division_id>=0),team text not null,
 submitted_by text not null,created_by uuid references auth.users(id) on delete set null,
 match_ref text,context_type text not null default 'match' check(context_type in ('match','non_match','skills')),sentiment text not null check(sentiment in ('positive','negative')),
 note text not null,created_at timestamptz not null default now()
);
create index if not exists judge_field_notes_scope_idx on public.judge_field_notes(event_id,division_id,session_id,created_at desc);
alter table public.judge_field_notes enable row level security;
revoke all on public.judge_field_notes from public,anon,authenticated;
grant select on public.judge_field_notes to authenticated;
drop policy if exists "judging leaders read field notes" on public.judge_field_notes;
create policy "judging leaders read field notes" on public.judge_field_notes for select to authenticated
 using(public.has_event_role(event_id,array['judge','admin']));

create or replace function public.submit_judge_field_note(p_id uuid,p_event uuid,p_team text,p_submitter text,p_sentiment text,p_note text,p_match_ref text default null,p_session uuid default null,p_division integer default 0,p_context text default 'match')
returns uuid language plpgsql security definer set search_path=public as $$
declare existing public.judge_field_notes;
begin
 if auth.uid() is null or not coalesce(public.has_event_role(p_event,array['ref','judge','admin']),false) then raise exception 'Referee, judge advisor or admin access required' using errcode='42501'; end if;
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
revoke all on function public.submit_judge_field_note(uuid,uuid,text,text,text,text,text,uuid,integer,text) from public,anon;
grant execute on function public.submit_judge_field_note(uuid,uuid,text,text,text,text,text,uuid,integer,text) to authenticated;
commit;
