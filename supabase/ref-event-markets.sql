-- Real VEX match markets; RC remains nonredeemable and developer-only.
begin;
alter table public.ref_markets drop constraint if exists ref_markets_demo_check;
alter table public.ref_markets add column if not exists event_id uuid references public.events(id);
alter table public.ref_markets add column if not exists vex_code text;
alter table public.ref_markets add column if not exists vex_division integer;
alter table public.ref_markets add column if not exists vex_match_id bigint;
alter table public.ref_markets add column if not exists match_phase text;
alter table public.ref_markets add column if not exists match_num integer;
alter table public.ref_markets add column if not exists red_teams text[];
alter table public.ref_markets add column if not exists blue_teams text[];
alter table public.ref_markets add column if not exists scheduled_at timestamptz;
alter table public.ref_markets add column if not exists prior_yes numeric not null default 0.5 check(prior_yes between 0.1 and 0.9);
alter table public.ref_markets add column if not exists starting_forecast jsonb;
alter table public.ref_markets add column if not exists source_verified_at timestamptz;
alter table public.ref_markets add column if not exists official_result jsonb;
create unique index if not exists ref_one_vex_match_market on public.ref_markets(event_id,vex_division,vex_match_id) where demo=false;
create or replace function public._ref_market_price(m public.ref_markets) returns numeric language sql immutable set search_path=public,pg_temp as $$select public._ref_price(m.q_yes+m.liquidity*ln(m.prior_yes),m.q_no+m.liquidity*ln(1-m.prior_yes),m.liquidity)$$;
create or replace function public._ref_event_trade_guard(m public.ref_markets) returns void language plpgsql stable set search_path=public,pg_temp as $$
begin
 if m.demo then return;end if;
 if m.official_result is not null then raise exception 'This match has started, changed or has a published result. Trading is closed.';end if;
 if m.source_verified_at is null or m.source_verified_at<now()-interval '60 seconds' then raise exception 'Match verification expired. Refresh the official match status before trading.';end if;
end $$;
create or replace function public._ref_import_match_market(p_actor uuid,p_payload jsonb) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare id uuid;e uuid:=(p_payload->>'eventId')::uuid;v integer:=(p_payload->>'division')::integer;mid bigint:=(p_payload->>'matchId')::bigint;scheduled timestamptz:=(p_payload->>'scheduledAt')::timestamptz;prob numeric:=(p_payload->'forecast'->>'yesEstimate')::numeric;red text[];blue text[];
begin
 if p_actor is null or not coalesce(public.refos_is_developer(p_actor),false) then raise exception 'Developer access required.';end if;
 if p_payload->>'phase' is null or p_payload->>'num' is null or (p_payload->>'num')::integer<1 or p_payload->>'verifiedAt' is null or (p_payload->>'verifiedAt')::timestamptz<now()-interval '60 seconds' or (p_payload->>'verifiedAt')::timestamptz>now()+interval '5 seconds' or e is null or v is null or v<1 or mid is null or mid<1 or scheduled is null or scheduled<now()+interval '7 minutes' or prob is null or prob not between 10 and 90 or p_payload->>'phase' not in ('qual','r16','qf','sf','final') then raise exception 'Match requires a verified future start and enough source statistics.';end if;
 if not exists(select 1 from public.event_settings where event_id=e and key='vex_event' and value->>'code'=p_payload->>'code') then raise exception 'The VEX event link changed. Reload the event.';end if;
 select array_agg(x) into red from jsonb_array_elements_text(p_payload->'red')x;select array_agg(x) into blue from jsonb_array_elements_text(p_payload->'blue')x;
 if cardinality(red) not between 1 and 2 or cardinality(blue)<>cardinality(red) or (select count(distinct n) from unnest(red||blue)n)<>cardinality(red||blue) then raise exception 'Invalid alliance assignments.';end if;
 insert into public.ref_markets(title,category,description,resolution_rules,closes_at,demo,event_id,vex_code,vex_division,vex_match_id,match_phase,match_num,red_teams,blue_teams,scheduled_at,prior_yes,starting_forecast,source_verified_at)
 values(left(p_payload->>'title',160),'Actual event match','Virtual RC market for a published VEX match. Opening estimate uses saved emcee records and VEX standings; it is not an official result.',
 'Yes if red has a strictly higher published VEX score than blue for this exact match and team assignment. Ties are No. A cancelled, removed or reassigned match may be voided for 50 RC per contract after review. Settlement requires a verified published score and an unconflicted developer. Trading closes five minutes before the published start.',scheduled-interval '5 minutes',false,e,p_payload->>'code',v,mid,p_payload->>'phase',(p_payload->>'num')::integer,red,blue,scheduled,prob/100,p_payload->'forecast',(p_payload->>'verifiedAt')::timestamptz)
 on conflict(event_id,vex_division,vex_match_id) where demo=false do nothing returning ref_markets.id into id;
 if id is null then select m.id into id from public.ref_markets m where m.event_id=e and m.vex_division=v and m.vex_match_id=mid and not m.demo;return id;end if;
 insert into public.ref_price_points(market_id,yes_price) values(id,prob);
 insert into public.ref_market_audit(market_id,actor,action,detail) values(id,p_actor,'event_imported','Published VEX match imported. Starting estimate locked at '||prob||'% using cached emcee stats and VEX standings. Standardized system market; importer cannot edit its rules or seed.');
 return id;
end $$;
create or replace function public._ref_verify_match_market(p_market uuid,p_verified timestamptz,p_result jsonb,p_close timestamptz default null) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare m public.ref_markets;next_close timestamptz;changed boolean;
begin
 if p_verified is null or p_verified<now()-interval '60 seconds' or p_verified>now()+interval '5 seconds' then raise exception 'Published match verification is stale.';end if;
 select * into m from public.ref_markets where id=p_market for update;if not found or m.demo or m.status in ('settled','void') then return;end if;
 next_close:=least(m.closes_at,coalesce(p_close,m.closes_at));
 changed:=p_result is distinct from m.official_result or next_close<>m.closes_at;
 update public.ref_markets set source_verified_at=p_verified,official_result=p_result,closes_at=case when p_result is not null then least(next_close,now()) else next_close end,status=case when p_result is not null then 'paused' else status end,revision=revision+case when changed then 1 else 0 end where id=p_market;
 if changed and p_result is not null then insert into public.ref_market_audit(market_id,action,detail) values(p_market,'source_verification','Published source status: '||coalesce(p_result->>'kind','unavailable')||'. Trading paused pending review.');end if;
end $$;

create or replace function public._ref_quote(m public.ref_markets,p_side text,p_action text,p_quantity integer) returns jsonb language plpgsql stable set search_path=public,pg_temp as $$
declare dy numeric:=0;dn numeric:=0;cost numeric;delta bigint;
begin
 if p_side is null or p_side not in ('yes','no') or p_action is null or p_action not in ('buy','sell') or p_quantity is null or p_quantity not between 1 and 50 then raise exception 'Choose Yes or No, buy or sell, and 1-50 contracts.';end if;
 perform public._ref_event_trade_guard(m);
 if m.status<>'open' or m.closes_at<=now() then raise exception 'This market is closed or paused.';end if;
 if p_side='yes' then dy:=p_quantity;else dn:=p_quantity;end if;
 if p_action='sell' then dy:=-dy;dn:=-dn;end if;
 if m.q_yes+dy<0 or m.q_no+dn<0 then raise exception 'Not enough contracts to sell.';end if;
 cost:=public._ref_cost(m.q_yes+dy+m.liquidity*ln(m.prior_yes),m.q_no+dn+m.liquidity*ln(1-m.prior_yes),m.liquidity)-public._ref_cost(m.q_yes+m.liquidity*ln(m.prior_yes),m.q_no+m.liquidity*ln(1-m.prior_yes),m.liquidity);
 delta:=case when p_action='buy' then -ceil(cost)::bigint-1 else floor(-cost)::bigint-1 end;
 return jsonb_build_object('creditDelta',delta,'fee',1,'revision',m.revision,'expiresAt',now()+interval '30 seconds','yesPrice',round(public._ref_price(m.q_yes+dy+m.liquidity*ln(m.prior_yes),m.q_no+dn+m.liquidity*ln(1-m.prior_yes),m.liquidity),2));
end $$;
create or replace function public.ref_snapshot() returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();result jsonb;
begin
 result:=jsonb_build_object(
 'account',(select to_jsonb(a)||jsonb_build_object('alias','REF-'||left(replace(a.user_id::text,'-',''),8)) from public.ref_accounts a where a.user_id=u),
 'markets',coalesce((select jsonb_agg(to_jsonb(m)||jsonb_build_object('yesPrice',case when m.status='void' then 50 when m.status='settled' then case when m.outcome='yes' then 100 else 0 end else round(public._ref_market_price(m),2) end,'volume',coalesce((select sum(t.quantity) from public.ref_trades t where t.market_id=m.id),0)) order by m.created_at desc) from public.ref_markets m),'[]'::jsonb),
 'positions',coalesce((select jsonb_agg(to_jsonb(p)) from public.ref_positions p where p.user_id=u),'[]'::jsonb),
 'trades',coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at desc) from (select * from public.ref_trades where user_id=u order by created_at desc limit 100)t),'[]'::jsonb),
 'ledger',coalesce((select jsonb_agg(to_jsonb(l) order by l.id desc) from (select * from public.ref_credit_ledger where user_id=u order by id desc limit 100)l),'[]'::jsonb),
 'chart',coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at) from (select x.*,row_number() over(partition by market_id order by id desc) rn from public.ref_price_points x)p where p.rn<=100),'[]'::jsonb),
 'leaderboard',coalesce((select jsonb_agg(to_jsonb(l) order by l.equity desc) from (select 'REF-'||left(replace(a.user_id::text,'-',''),8) alias,a.user_id=u as me,round(a.credits+coalesce(sum(case when m.status in ('open','paused') then p.yes_qty*public._ref_market_price(m)+p.no_qty*(100-public._ref_market_price(m)) else 0 end),0)) equity from public.ref_accounts a left join public.ref_positions p on p.user_id=a.user_id left join public.ref_markets m on m.id=p.market_id group by a.user_id,a.credits order by equity desc limit 25)l),'[]'::jsonb),
 'audit',coalesce((select jsonb_agg(to_jsonb(a) order by a.id desc) from (select market_id,action,detail,created_at,id from public.ref_market_audit order by id desc limit 50)a),'[]'::jsonb),
 'checkedAt',now());
 return result;
end $$;
create or replace function public.ref_settle_market(p_market uuid,p_outcome text,p_reason text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();m public.ref_markets;pos record;payout bigint;
begin
 if p_outcome is null or p_outcome not in ('yes','no','void') or p_reason is null or length(trim(p_reason)) not between 30 and 2000 then raise exception 'Choose Yes, No, or Void and document the published or fictional result (30-2000 characters).';end if;
 select * into m from public.ref_markets where id=p_market for update;if not found then raise exception 'Market not found.';end if;
 if not m.demo then
  if m.source_verified_at is null or m.source_verified_at<now()-interval '60 seconds' then raise exception 'Refresh the published result before settlement.';end if;
  if p_outcome='void' then
   if coalesce(m.official_result->>'kind','') not in ('removed','reassigned','cancelled') then raise exception 'Void requires a verified removed, reassigned or cancelled match.';end if;
  elsif coalesce(m.official_result->>'kind','')<>'score' or m.official_result->>'outcome' is distinct from p_outcome then raise exception 'Settlement must match the verified published VEX score. Ties are No.';end if;
 end if;
 if m.status in ('settled','void') then raise exception 'This market is already settled; its outcome cannot be changed.';end if;
 if m.closes_at>now() then raise exception 'Wait until the published close time before settlement.';end if;
 if exists(select 1 from public.ref_trades where user_id=u and market_id=p_market) then raise exception 'A developer who has traded this market cannot settle it. Ask another developer.';end if;
 for pos in select p.* from public.ref_positions p where p.market_id=p_market order by p.user_id loop
  perform 1 from public.ref_accounts where user_id=pos.user_id for update;
  payout:=case p_outcome when 'yes' then 100*pos.yes_qty when 'no' then 100*pos.no_qty else 50*(pos.yes_qty+pos.no_qty) end;
  update public.ref_accounts set credits=credits+payout where user_id=pos.user_id;
  insert into public.ref_credit_ledger(user_id,market_id,kind,delta) values(pos.user_id,p_market,case when p_outcome='void' then 'void' else 'settlement' end,payout);
 end loop;
 update public.ref_markets set status=case when p_outcome='void' then 'void' else 'settled' end,outcome=case when p_outcome='void' then null else p_outcome end,settled_by=u,settlement_note=trim(p_reason),settled_at=now(),revision=revision+1 where id=p_market;
 insert into public.ref_price_points(market_id,yes_price) values(p_market,case p_outcome when 'yes' then 100 when 'no' then 0 else 50 end);
 insert into public.ref_market_audit(market_id,actor,action,detail) values(p_market,u,'settled_'||p_outcome,trim(p_reason));
end $$;
revoke all on function public._ref_market_price(public.ref_markets),public._ref_event_trade_guard(public.ref_markets),public._ref_import_match_market(uuid,jsonb),public._ref_verify_match_market(uuid,timestamptz,jsonb,timestamptz) from public,anon,authenticated;
grant execute on function public._ref_import_match_market(uuid,jsonb),public._ref_verify_match_market(uuid,timestamptz,jsonb,timestamptz) to service_role;
notify pgrst,'reload schema';
commit;
