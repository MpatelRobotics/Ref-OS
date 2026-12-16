begin;
create or replace function public.reconcile_refos_tm_schedule(p_event uuid,p_session uuid,p_division integer,p_expected jsonb,p_rows jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare current_state jsonb; previous_rows jsonb; c jsonb; old_match public.matches%rowtype; saved_key text;
 added integer:=0; updated integer:=0; removed integer:=0; affected integer; teams_changed boolean;
begin
 if not coalesce(public.has_event_role(p_event,array['admin']),false) then raise exception 'Event administrator access required'; end if;
 if p_division is null or p_division<0 or jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows)<1 or jsonb_array_length(p_rows)>10000 or jsonb_typeof(p_expected) is distinct from 'array' then raise exception 'Invalid TM schedule'; end if;
 if p_session is not null and not exists(select 1 from public.league_sessions where id=p_session and event_id=p_event) then raise exception 'Invalid league session'; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) r where coalesce(r->>'phase','') not in('practice','qual','r16','qf','sf','final') or coalesce((r->>'num')::integer,0)<1 or jsonb_typeof(r->'red') is distinct from 'array' or jsonb_typeof(r->'blue') is distinct from 'array') then raise exception 'Invalid TM match'; end if;
 if exists(select 1 from jsonb_array_elements(p_rows) r group by r->>'phase',r->>'num' having count(*)>1) then raise exception 'Duplicate TM matches'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_event::text||coalesce(p_session::text,'')||p_division::text,0));
 perform 1 from public.matches where event_id=p_event and session_id is not distinct from p_session and division_id=p_division for update;
 select coalesce(jsonb_agg(jsonb_build_object('phase',phase,'num',num,'red',red,'blue',blue,'winner',nullif(winner,''),'redScore',red_score,'blueScore',blue_score,'field',nullif(field,''),'label',nullif(label,'')) order by phase collate "C",num),'[]'::jsonb) into current_state from public.matches where event_id=p_event and session_id is not distinct from p_session and division_id=p_division;
 if current_state is distinct from p_expected then raise exception 'The schedule changed during TM sync. Retry the sync.' using errcode='40001'; end if;
 saved_key:='tm_schedule_snapshot:division:'||p_division||':session:'||coalesce(p_session::text,'none');
 select value->'rows' into previous_rows from public.event_settings where event_id=p_event and key=saved_key;
 -- Remove only rows imported by a previous complete TM snapshot, with the same
 -- assignments. Local/manual matches and other divisions/sessions are retained.
 for c in select value from jsonb_array_elements(coalesce(previous_rows,'[]'::jsonb)) loop
  if not exists(select 1 from jsonb_array_elements(p_rows) r where r->>'phase'=c->>'phase' and r->>'num'=c->>'num') then
   delete from public.matches where event_id=p_event and session_id is not distinct from p_session and division_id=p_division and phase=c->>'phase' and num=(c->>'num')::integer and to_jsonb(red)=c->'red' and to_jsonb(blue)=c->'blue';
   get diagnostics affected=row_count; removed:=removed+affected;
  end if;
 end loop;
 for c in select value from jsonb_array_elements(p_rows) loop
  select * into old_match from public.matches where event_id=p_event and session_id is not distinct from p_session and division_id=p_division and phase=c->>'phase' and num=(c->>'num')::integer;
  if not found then
   insert into public.matches(event_id,session_id,division_id,phase,num,red,blue,field) values(p_event,p_session,p_division,c->>'phase',(c->>'num')::integer,array(select jsonb_array_elements_text(c->'red')),array(select jsonb_array_elements_text(c->'blue')),nullif(c->>'field',''));
   added:=added+1;
  else
   teams_changed:=to_jsonb(old_match.red) is distinct from c->'red' or to_jsonb(old_match.blue) is distinct from c->'blue';
   if teams_changed or (nullif(c->>'field','') is not null and old_match.field is distinct from c->>'field') then
    update public.matches set red=array(select jsonb_array_elements_text(c->'red')),blue=array(select jsonb_array_elements_text(c->'blue')),field=coalesce(nullif(c->>'field',''),field),red_score=case when teams_changed then null else red_score end,blue_score=case when teams_changed then null else blue_score end,winner=case when teams_changed then null else winner end
    where event_id=p_event and session_id is not distinct from p_session and division_id=p_division and phase=c->>'phase' and num=(c->>'num')::integer;
    updated:=updated+1;
   end if;
  end if;
 end loop;
 insert into public.event_settings(event_id,key,value) values(p_event,saved_key,jsonb_build_object('rows',p_rows,'source','TM API','importedAt',now())) on conflict(event_id,key) do update set value=excluded.value,updated_at=now();
 return jsonb_build_object('added',added,'updated',updated,'removed',removed);
end $$;
revoke all on function public.reconcile_refos_tm_schedule(uuid,uuid,integer,jsonb,jsonb) from public,anon;
grant execute on function public.reconcile_refos_tm_schedule(uuid,uuid,integer,jsonb,jsonb) to authenticated;
commit;
