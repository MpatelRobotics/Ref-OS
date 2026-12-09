-- AIR is distinct in both signed-in access and the public event directory.
begin;
create or replace function public.get_event_competition_program(p_event uuid)
returns text language sql stable security definer set search_path=public as $$
 select case when s.value->>'program' in ('iq','vexu','air') then s.value->>'program'
  when v.value->>'code' ~* '^(RE|VE)-(AIR|VEXAIR)-' then 'air'
  when v.value->>'code' ~* '^(RE|VE)-(U|VURC|VEXU)-' then 'vexu'
  when v.value->>'code' ~* '^(RE|VE)-(IQ|VIQRC|VIQC|IQRC)-' then 'iq' else 'v5' end
 from public.events e
 left join public.event_settings s on s.event_id=e.id and s.key='competition_program'
 left join public.event_settings v on v.event_id=e.id and v.key='vex_event'
 where e.id=p_event and public.has_event_role(p_event,array['ref','judge','emcee','inspection','admin']);
$$;
revoke all on function public.get_event_competition_program(uuid) from public,anon;
grant execute on function public.get_event_competition_program(uuid) to authenticated;
create or replace function public.list_refos_event_programs()
returns table(event_id uuid,program text)
language sql stable security definer set search_path=public as $$
 select visible.event_id,
  case when s.value->>'program' in ('iq','vexu','air') then s.value->>'program'
   when v.value->>'code' ~* '^(RE|VE)-(AIR|VEXAIR)-' then 'air'
   when v.value->>'code' ~* '^(RE|VE)-(U|VURC|VEXU)-' then 'vexu'
   when v.value->>'code' ~* '^(RE|VE)-(IQ|VIQRC|VIQC|IQRC)-' then 'iq' else 'v5' end
 from public.list_refos_events() visible
 left join public.event_settings s on s.event_id=visible.event_id and s.key='competition_program'
 left join public.event_settings v on v.event_id=visible.event_id and v.key='vex_event';
$$;
revoke all on function public.list_refos_event_programs() from public;
grant execute on function public.list_refos_event_programs() to anon,authenticated;
notify pgrst,'reload schema';
commit;
