-- Exercise the installed function with temporary fixture records; retain no event changes.
begin;
create function pg_temp.tm_state(e uuid,d integer) returns jsonb language sql as $$
 select coalesce(jsonb_agg(jsonb_build_object('phase',phase,'num',num,'red',red,'blue',blue,'winner',nullif(winner,''),'redScore',red_score,'blueScore',blue_score,'field',nullif(field,''),'label',nullif(label,'')) order by phase collate "C",num),'[]'::jsonb) from public.matches where event_id=e and session_id is null and division_id=d;
$$;
do $$
declare e uuid; u uuid; sid uuid; first_rows jsonb; next_rows jsonb; result jsonb; caught boolean:=false;
begin
 select event_id,user_id into e,u from public.event_members where role='admin' limit 1;
 if e is null then raise exception 'No test admin available'; end if;
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
 if not public.has_event_role(e,array['admin']) then raise exception 'Test admin cannot access selected event'; end if;
 insert into public.matches(event_id,division_id,phase,num,red,blue,red_score,blue_score,winner) values(e,999999,'qual',1,array['1A','2B'],array['3C','4D'],90,10,'red'),(e,999999,'qual',2,array['1A','2B'],array['3C','4D'],null,null,null),(e,999999,'qual',99,array['9A','9B'],array['9C','9D'],null,null,null),(e,999998,'qual',1,array['8A','8B'],array['8C','8D'],null,null,null);
 first_rows:='[{"phase":"qual","num":1,"red":["1A","2B"],"blue":["3C","4D"]},{"phase":"qual","num":2,"red":["1A","2B"],"blue":["3C","4D"]}]';
 insert into public.league_sessions(event_id,name,ord) values(e,'TM sync rollback check',999999) returning id into sid;
 insert into public.matches(event_id,session_id,division_id,phase,num,red,blue) values(e,sid,999999,'qual',1,array['7A','7B'],array['7C','7D']);
 set local role authenticated;
 perform public.reconcile_refos_tm_schedule(e,null,999999,pg_temp.tm_state(e,999999),first_rows);
 next_rows:='[{"phase":"qual","num":1,"red":["5E","6F"],"blue":["3C","4D"],"field":"Field 2"},{"phase":"qual","num":3,"red":["1A","2B"],"blue":["3C","4D"]}]';
 result:=public.reconcile_refos_tm_schedule(e,null,999999,pg_temp.tm_state(e,999999),next_rows);
 if result<> '{"added":1,"updated":1,"removed":1}'::jsonb then raise exception 'Unexpected reconcile counts: %',result; end if;
 if not exists(select 1 from public.matches where event_id=e and division_id=999999 and num=1 and red=array['5E','6F'] and red_score is null and blue_score is null and winner is null and field='Field 2') then raise exception 'Regenerated assignments or score reset failed'; end if;
 if not exists(select 1 from public.matches where event_id=e and session_id=sid and division_id=999999 and red=array['7A','7B']) then raise exception 'Other league session was changed'; end if;
 if not exists(select 1 from public.matches where event_id=e and division_id=999999 and num=99) or not exists(select 1 from public.matches where event_id=e and division_id=999998 and red=array['8A','8B']) then raise exception 'Manual/other division match was changed'; end if;
 begin perform public.reconcile_refos_tm_schedule(e,null,999999,'[]',next_rows); exception when others then caught:=position('schedule changed' in sqlerrm)>0; end;
 if not caught then raise exception 'Concurrent edit was not rejected'; end if;
 caught:=false;
 begin perform public.reconcile_refos_tm_schedule(e,null,999999,pg_temp.tm_state(e,999999),'[]'); exception when others then caught:=position('Invalid TM schedule' in sqlerrm)>0; end;
 if not caught then raise exception 'Empty snapshot was not rejected'; end if;
 perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
 perform set_config('request.jwt.claims','{"role":"authenticated"}',true);
 caught:=false;
 begin perform public.reconcile_refos_tm_schedule(e,null,999999,'[]',next_rows); exception when others then caught:=position('administrator access required' in sqlerrm)>0; end;
 if not caught then raise exception 'Unauthorized access was not rejected'; end if;
 reset role;
 if has_function_privilege('anon','public.reconcile_refos_tm_schedule(uuid,uuid,integer,jsonb,jsonb)','execute') then raise exception 'Anonymous access is enabled'; end if;
end $$;
select 'TM regeneration, stale-write rejection, empty snapshot protection, manual match preservation, division isolation, and authorization checks passed' as result;

rollback;
