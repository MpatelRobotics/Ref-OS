begin;
alter table public.judge_field_notes add column if not exists form_details jsonb not null default '{}'::jsonb;
-- Retain the original submission RPC for older app sessions. Its event, role,
-- team, session, privacy and duplicate checks are reused without weakening them.
create or replace function public.submit_judge_field_note_form(p_id uuid,p_event uuid,p_team text,p_submitter text,p_sentiment text,p_note text,p_form jsonb,p_match_ref text default null,p_session uuid default null,p_division integer default 0,p_context text default 'match')
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare k text; clean jsonb:='{}'; existing jsonb; result uuid;
begin
 if jsonb_typeof(p_form) is distinct from 'object' or octet_length(p_form::text)>6000 then raise exception 'Complete the field note form'; end if;
 foreach k in array array['teamName','organizationName','volunteerPosition','signerName','signerRole','signedDate','signedTime'] loop
  if jsonb_typeof(p_form->k) is distinct from 'string' or length(trim(p_form->>k)) not between 1 and (case when k in('teamName','organizationName') then 180 else 120 end) then raise exception 'Complete team, organization, volunteer position, and leadership sign-off'; end if;
  clean:=clean||jsonb_build_object(k,trim(p_form->>k));
 end loop;
 if clean->>'signerRole' not in('Head Referee','Division Manager','Field Manager','Event Partner') then raise exception 'Choose a leadership sign-off position'; end if;
 if clean->>'signedDate' !~ '^\d{4}-\d{2}-\d{2}$' or clean->>'signedTime' !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'Choose a valid sign-off date and time'; end if;
 perform (clean->>'signedDate')::date;
 result:=public.submit_judge_field_note(p_id=>p_id,p_event=>p_event,p_team=>p_team,p_submitter=>p_submitter,p_sentiment=>p_sentiment,p_note=>p_note,p_match_ref=>p_match_ref,p_session=>p_session,p_division=>p_division,p_context=>p_context);
 select form_details into existing from public.judge_field_notes where id=result for update;
 if existing<>'{}'::jsonb and existing<>clean then raise exception 'This note was already saved with different form details. Close the form to start a new note.'; end if;
 update public.judge_field_notes set form_details=clean where id=result;
 return result;
end $$;
revoke all on function public.submit_judge_field_note_form(uuid,uuid,text,text,text,text,jsonb,text,uuid,integer,text) from public,anon;
grant execute on function public.submit_judge_field_note_form(uuid,uuid,text,text,text,text,jsonb,text,uuid,integer,text) to authenticated;
commit;
