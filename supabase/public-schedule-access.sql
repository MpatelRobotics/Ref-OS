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
commit;
