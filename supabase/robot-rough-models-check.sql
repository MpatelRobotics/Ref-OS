begin;
do $$
declare e uuid; u uuid; outsider uuid:=gen_random_uuid(); other_event uuid; n integer; blocked boolean:=false;
begin
 select event_id,user_id into e,u from public.event_members where role='admin' limit 1;
 perform set_config('request.jwt.claim.sub',u::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated')::text,true);
 if not public.has_event_role(e,array['admin']) then raise exception 'No valid test Admin'; end if;
 select id into other_event from public.events where id<>e limit 1;
 insert into public.teams(event_id,number,name) values(e,'999999RM','Rollback-only rough model check');
 set local role authenticated;
 insert into public.robot_rough_models(event_id,team,config) values(e,'999999RM','{"version":1,"parts":[],"references":{}}');
 update public.robot_rough_models set config='{"version":1,"parts":[],"references":{"front":"example"}}' where event_id=e and team='999999RM';
 select count(*) into n from public.robot_rough_models where event_id=e and team='999999RM' and config->'references'->>'front'='example';
 if n<>1 then raise exception 'Admin saving or loading failed'; end if;
 perform set_config('request.jwt.claim.sub',outsider::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',outsider,'role','authenticated')::text,true);
 select count(*) into n from public.robot_rough_models where event_id=e;
 if n<>0 then raise exception 'Nonmember can read another event'; end if;
 update public.robot_rough_models set config='{"version":1,"parts":[]}' where event_id=e;
 get diagnostics n=row_count;
 if n<>0 then raise exception 'Nonmember can edit another event'; end if;
 begin
 insert into public.robot_rough_models(event_id,team,config) values(other_event,'999999RM','{"version":1,"parts":[]}');
 exception when insufficient_privilege then blocked:=true;
 end;
 if not blocked then raise exception 'Nonmember insert was not blocked'; end if;
 reset role;
 if has_table_privilege('anon','public.robot_rough_models','select') then raise exception 'Anonymous model access enabled'; end if;
end $$;
select 'Admin save/load and event isolation checks passed; all fixture changes rolled back' as result;
rollback;
