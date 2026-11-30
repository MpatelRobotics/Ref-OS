-- Only public dates for linked events already visible in the directory.
create or replace function public.list_refos_event_dates()
returns table(event_id uuid, start_date text, end_date text)
language sql stable security definer set search_path=public as $$
 select links.event_id, left(v.value->>'start',10), left(v.value->>'end',10)
 from public.list_refos_event_links() links
 join public.event_settings v on v.event_id=links.event_id and v.key='vex_event';
$$;
revoke all on function public.list_refos_event_dates() from public;
grant execute on function public.list_refos_event_dates() to anon,authenticated;
