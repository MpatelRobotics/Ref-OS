begin;
alter table public.judge_field_notes add column if not exists revision integer not null default 1;
alter table public.judge_field_notes add column if not exists updated_at timestamptz;
update public.judge_field_notes set updated_at=created_at where updated_at is null;
alter table public.judge_field_notes alter column updated_at set default now();
alter table public.judge_field_notes alter column updated_at set not null;
create table if not exists public.judge_field_note_edits(
 id uuid primary key,
 note_id uuid not null references public.judge_field_notes(id) on delete cascade,
 event_id uuid not null references public.events(id) on delete cascade,
 revision integer not null check(revision>1),
 edited_by uuid references auth.users(id) on delete set null,
 edited_at timestamptz not null default now(),
 before_note jsonb not null,
 after_note jsonb not null,
 unique(note_id,revision)
);
alter table public.judge_field_note_edits enable row level security;
revoke all on public.judge_field_note_edits from public,anon,authenticated;
grant select on public.judge_field_note_edits to authenticated;
-- Authors see only their own submissions. The existing leadership read policy stays.
drop policy if exists "authors read own field notes" on public.judge_field_notes;
create policy "authors read own field notes" on public.judge_field_notes for select to authenticated using(
 created_by=auth.uid() and public.has_event_role(event_id,array['ref','inspection','emcee','judge','admin'])
);
drop policy if exists "leaders and authors read note edits" on public.judge_field_note_edits;
create policy "leaders and authors read note edits" on public.judge_field_note_edits for select to authenticated using(
 exists(select 1 from public.judge_field_notes n where n.id=note_id and n.event_id=judge_field_note_edits.event_id and (public.has_event_role(n.event_id,array['admin','judge']) or n.created_by=auth.uid() and public.has_event_role(n.event_id,array['ref','inspection','emcee','judge','admin'])))
);
create or replace function public.edit_judge_field_note(p_id uuid,p_event uuid,p_expected_revision integer,p_edit_id uuid,p_team text,p_submitter text,p_sentiment text,p_note text,p_form jsonb,p_match_ref text default null,p_context text default 'match')
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare original public.judge_field_notes; prior public.judge_field_note_edits; changes jsonb; snapshot jsonb; k text; clean jsonb:='{}';
begin
 if auth.uid() is null or not coalesce(public.has_event_role(p_event,array['ref','inspection','emcee','judge','admin']),false) then raise exception 'Volunteer access required' using errcode='42501'; end if;
 select * into original from public.judge_field_notes where id=p_id and event_id=p_event and created_by=auth.uid() for update;
 if not found then raise exception 'You can edit only your own field notes in this event' using errcode='42501'; end if;
 if not exists(select 1 from public.events where id=p_event and archived_at is null) then raise exception 'Event unavailable or archived'; end if;
 p_team:=upper(trim(p_team));p_submitter:=trim(p_submitter);p_note:=trim(p_note);p_match_ref:=nullif(trim(p_match_ref),'');
 if p_context is null or p_context not in('match','non_match','skills') then raise exception 'Choose Match, Non-match or Skills'; end if;
 if p_context='non_match' then p_match_ref:=null; end if;
 if p_edit_id is null or coalesce(length(p_team),0) not between 1 and 20 or coalesce(length(p_submitter),0) not between 1 and 120 or coalesce(length(p_note),0) not between 1 and 8000 or p_sentiment is null or p_sentiment not in('positive','negative') or coalesce(length(p_match_ref),0)>80 then raise exception 'Complete team, submitter, feedback and notes'; end if;
 if not exists(select 1 from public.teams where event_id=p_event and upper(number)=p_team) then raise exception 'Team is not part of this event'; end if;
 if jsonb_typeof(p_form) is distinct from 'object' or octet_length(p_form::text)>6000 then raise exception 'Complete the field note form'; end if;
 foreach k in array array['teamName','organizationName','volunteerPosition','signerName','signerRole','signedDate','signedTime'] loop
  if (p_form?k and jsonb_typeof(p_form->k) is distinct from 'string') or length(trim(coalesce(p_form->>k,''))) not between 0 and (case when k in('teamName','organizationName') then 180 else 120 end) then raise exception 'Check the field note form details'; end if;
  clean:=clean||jsonb_build_object(k,trim(coalesce(p_form->>k,'')));
 end loop;
 if coalesce(clean->>'volunteerPosition','')='' then raise exception 'Complete your volunteer position'; end if;
 if clean->>'signerRole'<>'' and clean->>'signerRole' not in('Head Referee','Division Manager','Field Manager','Event Partner') then raise exception 'Choose a leadership sign-off position'; end if;
 if (clean->>'signedDate'<>'' and clean->>'signedDate' !~ '^\d{4}-\d{2}-\d{2}$' ) or (clean->>'signedTime'<>'' and clean->>'signedTime' !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') then raise exception 'Choose a valid sign-off date and time'; end if;
 if clean->>'signedDate'<>'' then perform (clean->>'signedDate')::date; end if;

 changes:=jsonb_build_object('team',p_team,'submitted_by',p_submitter,'sentiment',p_sentiment,'note',p_note,'form_details',clean,'match_ref',p_match_ref,'context_type',p_context);
 select * into prior from public.judge_field_note_edits where id=p_edit_id;
 if found then
  if prior.note_id<>p_id or prior.edited_by is distinct from auth.uid() or not(prior.after_note @> changes) then raise exception 'This edit request was already used for different changes'; end if;
  return p_id;
 end if;
 if p_expected_revision is distinct from original.revision then raise exception 'This note changed after you opened it. Discard the saved edit draft, refresh your notes, and reopen it before editing.' using errcode='40001'; end if;
 snapshot:=to_jsonb(original);
 if snapshot @> changes then return p_id; end if;
 update public.judge_field_notes set team=p_team,submitted_by=p_submitter,sentiment=p_sentiment,note=p_note,form_details=clean,match_ref=p_match_ref,context_type=p_context,revision=original.revision+1,updated_at=clock_timestamp() where id=p_id;
 insert into public.judge_field_note_edits(id,note_id,event_id,revision,edited_by,before_note,after_note)
 select p_edit_id,p_id,p_event,n.revision,auth.uid(),snapshot,to_jsonb(n) from public.judge_field_notes n where n.id=p_id;
 return p_id;
end $$;
revoke all on function public.edit_judge_field_note(uuid,uuid,integer,uuid,text,text,text,text,jsonb,text,text) from public,anon;
grant execute on function public.edit_judge_field_note(uuid,uuid,integer,uuid,text,text,text,text,jsonb,text,text) to authenticated;
commit;
