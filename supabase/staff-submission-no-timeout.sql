begin;
-- Keep every existing QR token and signed-out/disabled state unchanged.
alter table public.staff_submission_sessions alter column expires_at set default 'infinity'::timestamptz;
update public.staff_submission_sessions s set expires_at='infinity'::timestamptz
from public.staff_submission_links l
where s.link_id=l.id and s.closed_at is null and l.revoked_at is null and l.expires_at>now();
create or replace function public.open_staff_submission_session(p_token text,p_id uuid) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare l public.staff_submission_links;s public.staff_submission_sessions;label text;
begin
 if auth.uid() is null or p_id is null or coalesce(length(p_token),0)<>72 then raise exception 'Scan a valid staff QR code';end if;
 select * into l from public.staff_submission_links where token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex') and revoked_at is null and expires_at>now() for update;
 if not found then raise exception 'This staff QR code has expired or was disabled';end if;
 select name into label from public.events where id=l.event_id and archived_at is null;if not found then raise exception 'Event unavailable';end if;
 if l.display_cipher is null then update public.staff_submission_links set display_cipher=extensions.pgp_sym_encrypt(p_token,public.staff_submission_display_key()) where id=l.id and display_cipher is null;end if;
 select * into s from public.staff_submission_sessions where id=p_id for update;
 if found then
  if s.user_id<>auth.uid() or s.link_id<>l.id or s.closed_at is not null then raise exception 'Staff session ended. Scan the QR code again.';end if;
 else
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,1));
  if (select count(*) from public.staff_submission_sessions where user_id=auth.uid() and created_at>now()-interval '1 hour')>=10 then raise exception 'Too many staff sessions. Try again later.';end if;
  insert into public.staff_submission_sessions(id,link_id,user_id) values(p_id,l.id,auth.uid()) returning * into s;
 end if;
 return jsonb_build_object('id',s.id,'eventName',label,'expiresAt',null,'teams',coalesce((select jsonb_agg(jsonb_build_object('number',number,'name',name,'organization',organization) order by number) from public.teams where event_id=l.event_id),'[]'::jsonb));
end $$;
create or replace function public.close_staff_submission_session(p_id uuid) returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin update public.staff_submission_sessions set closed_at=now() where id=p_id and user_id=auth.uid() and closed_at is null;end $$;
create or replace function public.submit_staff_form(p_session uuid,p_id uuid,p_kind text,p_form jsonb) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare s public.staff_submission_sessions;l public.staff_submission_links;r public.staff_submission_receipts;t public.teams;person text;position text;team_number text;note text;context text;match_ref text;sentiment text;details jsonb;
begin
 select * into s from public.staff_submission_sessions where id=p_session and user_id=auth.uid() for update;
 if not found or s.closed_at is not null then raise exception 'Staff session ended. Scan the QR code again.' using errcode='42501';end if;
 select * into l from public.staff_submission_links where id=s.link_id and revoked_at is null and expires_at>now() for share;
 if not found or not exists(select 1 from public.events where id=l.event_id and archived_at is null) then raise exception 'Staff QR code is no longer available' using errcode='42501';end if;
 if p_id is null or p_kind is null or p_kind not in ('sportsmanship','energy','field_note') or jsonb_typeof(p_form) is distinct from 'object' or octet_length(p_form::text)>14000 then raise exception 'Choose a supported staff form';end if;
 select * into r from public.staff_submission_receipts where id=p_id;
 if found then if r.guest_session=p_session and r.kind=p_kind and r.payload=p_form then return p_id;else raise exception 'Submission ID already used';end if;end if;
 person:=trim(p_form->>'submitter');position:=trim(p_form->>'position');team_number:=upper(trim(p_form->>'team'));note:=trim(p_form->>'note');
 if coalesce(length(person),0) not between 1 and 120 or coalesce(length(position),0) not between 1 and 120 or coalesce(length(note),0) not between 1 and 8000 then raise exception 'Enter who is submitting, volunteer position and notes';end if;
 select * into t from public.teams where event_id=l.event_id and upper(number)=team_number;if not found then raise exception 'Choose a team in this event';end if;
 if (select count(*) from public.staff_submission_receipts where guest_session=p_session)>=20 then raise exception 'Session submission limit reached';end if;
 if exists(select 1 from public.staff_submission_receipts where guest_session=p_session and created_at>now()-interval '3 seconds') then raise exception 'Please wait a few seconds before submitting again';end if;
 context:=coalesce(p_form->>'context','non_match');match_ref:=nullif(trim(p_form->>'matchRef'),'');
 if context not in ('match','skills','non_match') or coalesce(length(match_ref),0)>80 or coalesce(length(p_form->>'whereWhen'),0)>500 then raise exception 'Check the activity details';end if;
 if context='non_match' then match_ref:=null;end if;
 if p_kind='field_note' then
  sentiment:=p_form->>'sentiment';if sentiment is null or sentiment not in ('positive','negative') then raise exception 'Choose positive or negative';end if;
  details:=jsonb_build_object('teamName',coalesce(t.name,''),'organizationName',coalesce(t.organization,''),'volunteerPosition',position,'signerName','','signerRole','','signedDate','','signedTime','');
  insert into public.judge_field_notes(id,event_id,session_id,division_id,team,submitted_by,created_by,match_ref,context_type,sentiment,note,form_details)
  values(p_id,l.event_id,l.session_id,l.division_id,t.number,person,null,match_ref,context,sentiment,note,details);
 else
  insert into public.nominations(id,event_id,session_id,award,team,reason,where_when,nominated_by,nominated_role)
  values(p_id,l.event_id,l.session_id,p_kind,t.number,note,nullif(trim(p_form->>'whereWhen'),''),jsonb_build_object('v',1,'n',person,'f',person)::text,position);
 end if;
 insert into public.staff_submission_receipts(id,guest_session,kind,payload) values(p_id,p_session,p_kind,p_form);
 return p_id;
end $$;
notify pgrst,'reload schema';
commit;
