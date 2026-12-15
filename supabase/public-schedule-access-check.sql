begin;
-- Expose only the event's sign-in button preference, not private event settings.
create or replace function public.get_event_schedule_access(p_event uuid) returns boolean
language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.events e where e.id=p_event and e.archived_at is null
 and public.refos_test_event_allowed(e.id)
 and not exists(select 1 from public.event_settings s where s.event_id=e.id and s.key='public_schedule_access' and s.value->'enabled'='false'::jsonb));
$$;
revoke all on function public.get_event_schedule_access(uuid) from public;
grant execute on function public.get_event_schedule_access(uuid) to anon,authenticated;
notify pgrst,'reload schema';
do $$declare e uuid:=gen_random_uuid();begin
 insert into public.events(id,name,join_code) values(e,'Schedule button visibility check',gen_random_uuid()::text);
 if not public.get_event_schedule_access(e) then raise exception 'Existing event default should be visible';end if;
 insert into public.event_settings(event_id,key,value) values(e,'public_schedule_access','{"enabled":false}'::jsonb);
 if public.get_event_schedule_access(e) then raise exception 'Hidden preference did not persist';end if;
 perform set_config('refos.test.event',e::text,true);
end $$;
set local role anon;
do $$begin if public.get_event_schedule_access(current_setting('refos.test.event')::uuid) then raise exception 'Anonymous sign-in ignored hidden preference';end if;end $$;
reset role;
update public.event_settings set value='{"enabled":true}'::jsonb where event_id=current_setting('refos.test.event')::uuid and key='public_schedule_access';
set local role anon;
do $$begin if not public.get_event_schedule_access(current_setting('refos.test.event')::uuid) then raise exception 'Anonymous sign-in ignored visible preference';end if;if public.get_event_schedule_access(gen_random_uuid()) then raise exception 'Unknown event should not offer schedule';end if;end $$;
reset role;
rollback;
