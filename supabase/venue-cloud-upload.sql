begin;
-- Import receipts make retries and later venue edits safe without overwriting cloud edits.
create table if not exists public.refos_venue_cloud_receipts (
 event_id uuid references public.events(id) on delete cascade,
 kind text not null, record_id text not null, source_hash text not null,
 cloud_snapshot jsonb, primary key(event_id,kind,record_id)
);
alter table public.refos_venue_cloud_receipts enable row level security;
revoke all on public.refos_venue_cloud_receipts from public,anon,authenticated;

create or replace function public.upload_venue_record(p_event uuid,p_record jsonb,p_photo_paths text[] default null,p_preview boolean default false)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
 k text:=p_record->>'kind'; rid text:=p_record->>'recordId';
 d jsonb:=p_record->'data'; gone boolean:=coalesce((p_record->>'deleted')::boolean,false);
 v public.violations; f public.field_log; r public.ref_roster;
 before_row jsonb; after_row jsonb; receipt public.refos_venue_cloud_receipts;
 fingerprint text:=md5(p_record::text); exists_receipt boolean;
begin
 if auth.uid() is null or not coalesce(public.has_event_role(p_event,array['admin']),false) then raise exception 'Event admin access required'; end if;
 if not exists(select 1 from public.events where id=p_event and archived_at is null) then raise exception 'Event unavailable or archived'; end if;
 if k not in ('violation','field_log','roster','presence') or k is null or rid is null then raise exception 'Unsupported venue record'; end if;
 if k='presence' then return jsonb_build_object('status','skipped'); end if;
 if octet_length(p_record::text)>7500000 then raise exception 'Venue record too large'; end if;
 if d->>'session_id' is not null and not exists(select 1 from public.league_sessions where id=(d->>'session_id')::uuid and event_id=p_event) then raise exception 'Session belongs to another event'; end if;
 if k='field_log' and d->>'kind' in ('role_code_update','role_code_request') then raise exception 'Access changes cannot be imported'; end if;
 if p_photo_paths is not null and exists(select 1 from unnest(p_photo_paths) path where path not like p_event::text||'/'||rid||'/venue-%') then raise exception 'Invalid photo path'; end if;
 perform pg_advisory_xact_lock(hashtext(p_event::text),hashtext(k||':'||rid));
 if k='violation' then
  select * into v from public.violations where id=rid::uuid for update;
  if found then before_row:=to_jsonb(v); end if;
 elsif k='field_log' then
  select * into f from public.field_log where id=rid::uuid for update;
  if found then before_row:=to_jsonb(f); end if;
 else
  if coalesce(d->>'name','')='' then raise exception 'Roster name required'; end if;
  select * into r from public.ref_roster where event_id=p_event and name=d->>'name' for update;
  if found then before_row:=to_jsonb(r); end if;
 end if;
 if before_row is not null and before_row->>'event_id'<>p_event::text then raise exception 'Record belongs to another event'; end if;
 select * into receipt from public.refos_venue_cloud_receipts where event_id=p_event and kind=k and record_id=rid;
 exists_receipt:=found;
 if exists_receipt and receipt.cloud_snapshot is distinct from before_row then
  return jsonb_build_object('status','conflict','message','This record changed in Cloud. Review it before merging.');
 end if;
 if exists_receipt and receipt.source_hash=fingerprint then return jsonb_build_object('status','unchanged'); end if;
 if not exists_receipt and before_row is not null then
  if k='roster' and not gone then return jsonb_build_object('status','skipped'); end if;
  return jsonb_build_object('status','conflict','message','A Cloud record with this ID already exists. It was kept unchanged.');
 end if;
 if p_preview then return jsonb_build_object('status','ready'); end if;
 if gone then
  if k='violation' then delete from public.violations where id=rid::uuid and event_id=p_event;
  elsif k='field_log' then delete from public.field_log where id=rid::uuid and event_id=p_event;
  else delete from public.ref_roster where event_id=p_event and name=d->>'name'; end if;
 else
  if k='violation' then
   v:=jsonb_populate_record(null::public.violations,d-'venue_photos');
   if v.team is null or v.type is null or v.created_at is null then raise exception 'Invalid violation'; end if;
   if coalesce(jsonb_array_length(d->'venue_photos'),0)<>coalesce(cardinality(p_photo_paths),0) then raise exception 'All venue photos must be uploaded first'; end if;
   insert into public.violations(id,event_id,team,type,code,rule_desc,notes,match_info,logged_by,logged_by_user,photo_paths,created_at,session_id)
   values(rid::uuid,p_event,v.team,v.type,v.code,v.rule_desc,v.notes,v.match_info,v.logged_by,v.logged_by_user,coalesce(p_photo_paths,'{}'),v.created_at,v.session_id)
   on conflict(id) do update set team=excluded.team,type=excluded.type,code=excluded.code,rule_desc=excluded.rule_desc,notes=excluded.notes,match_info=excluded.match_info,logged_by=excluded.logged_by,logged_by_user=excluded.logged_by_user,photo_paths=excluded.photo_paths,created_at=excluded.created_at,session_id=excluded.session_id
   where before_row is not null and to_jsonb(violations.*)=before_row
   returning to_jsonb(violations.*) into after_row;
  elsif k='field_log' then
   f:=jsonb_populate_record(null::public.field_log,d);
   if f.kind is null or f.created_at is null then raise exception 'Invalid field log'; end if;
   insert into public.field_log(id,event_id,kind,field,match_ref,match_id,alliance,team,teams,note,logged_by,created_at,session_id)
   values(rid::uuid,p_event,f.kind,f.field,f.match_ref,f.match_id,f.alliance,f.team,f.teams,f.note,f.logged_by,f.created_at,f.session_id)
   on conflict(id) do update set kind=excluded.kind,field=excluded.field,match_ref=excluded.match_ref,match_id=excluded.match_id,alliance=excluded.alliance,team=excluded.team,teams=excluded.teams,note=excluded.note,logged_by=excluded.logged_by,created_at=excluded.created_at,session_id=excluded.session_id
   where before_row is not null and to_jsonb(field_log.*)=before_row
   returning to_jsonb(field_log.*) into after_row;
  else
   insert into public.ref_roster(event_id,name,role,last_seen) values(p_event,d->>'name',d->>'role',coalesce((d->>'last_seen')::timestamptz,now()))
   on conflict(event_id,name) do update set role=excluded.role,last_seen=excluded.last_seen
   where before_row is not null and to_jsonb(ref_roster.*)=before_row
   returning to_jsonb(ref_roster.*) into after_row;
  end if;
 end if;
 if not gone and after_row is null then return jsonb_build_object('status','conflict','message','Cloud changed during upload. Retry after review.'); end if;
 insert into public.refos_venue_cloud_receipts values(p_event,k,rid,fingerprint,after_row)
 on conflict(event_id,kind,record_id) do update set source_hash=excluded.source_hash,cloud_snapshot=excluded.cloud_snapshot;
 return jsonb_build_object('status','uploaded');
end; $$;
revoke all on function public.upload_venue_record(uuid,jsonb,text[],boolean) from public,anon;
grant execute on function public.upload_venue_record(uuid,jsonb,text[],boolean) to authenticated;
commit;
