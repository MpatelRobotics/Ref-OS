-- Keep saved manual labels when older clients rediscover divisions after an app refresh.
create or replace function public.preserve_refos_division_labels()
returns trigger language plpgsql set search_path=public as $$
begin
 if old.key='vex_divisions' and new.key='vex_divisions'
 and jsonb_typeof(old.value->'divisions')='array'
 and jsonb_typeof(new.value->'divisions')='array' then
  new.value=jsonb_set(new.value,'{divisions}',coalesce((
   select jsonb_agg(case
    when saved.row->'customName'='true'::jsonb and incoming.row->'customName' is distinct from 'true'::jsonb
    then incoming.row || jsonb_build_object('name',saved.row->'name','customName',true)
     || case when saved.row ? 'fieldNames' then jsonb_build_object('fieldNames',saved.row->'fieldNames') else '{}'::jsonb end
     || case when saved.row ? 'fieldCount' then jsonb_build_object('fieldCount',saved.row->'fieldCount') else '{}'::jsonb end
    else incoming.row end order by incoming.n)
   from jsonb_array_elements(new.value->'divisions') with ordinality incoming(row,n)
   left join lateral (select previous.item as row from jsonb_array_elements(old.value->'divisions') as previous(item) where previous.item->>'id'=incoming.row->>'id' limit 1) saved on true
  ),'[]'::jsonb));
 end if;
 return new;
end;
$$;
drop trigger if exists preserve_refos_division_labels on public.event_settings;
create trigger preserve_refos_division_labels before update on public.event_settings
for each row execute function public.preserve_refos_division_labels();
