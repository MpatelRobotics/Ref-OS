-- REF developer preview: virtual, nonredeemable Ref-OS Credits only.
begin;
create table if not exists public.ref_accounts(
 user_id uuid primary key references auth.users(id) on delete cascade,
 alias text not null unique,
 credits bigint not null default 10000 check(credits>=0),
 paused_until timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists public.ref_markets(
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(title) between 8 and 160),
 category text not null default 'Robotics demo',
 description text not null,
 resolution_rules text not null,
 closes_at timestamptz not null,
 status text not null default 'open' check(status in ('open','paused','settled','void')),
 outcome text check(outcome in ('yes','no')),
 q_yes numeric not null default 0 check(q_yes>=0),
 q_no numeric not null default 0 check(q_no>=0),
 liquidity numeric not null default 500 check(liquidity between 100 and 5000),
 revision integer not null default 0,
 created_by uuid references auth.users(id) on delete set null,
 settled_by uuid references auth.users(id) on delete set null,
 settlement_note text,
 created_at timestamptz not null default now(),
 settled_at timestamptz,
 demo boolean not null default true check(demo=true)
);
create table if not exists public.ref_positions(
 user_id uuid not null references public.ref_accounts(user_id) on delete cascade,
 market_id uuid not null references public.ref_markets(id),
 yes_qty integer not null default 0 check(yes_qty between 0 and 100),
 no_qty integer not null default 0 check(no_qty between 0 and 100),
 primary key(user_id,market_id),check(yes_qty+no_qty<=100)
);
create table if not exists public.ref_trades(
 id uuid primary key,
 user_id uuid not null references public.ref_accounts(user_id),
 market_id uuid not null references public.ref_markets(id),
 side text not null check(side in ('yes','no')),
 action text not null check(action in ('buy','sell')),
 quantity integer not null check(quantity between 1 and 50),
 credit_delta bigint not null,
 fee integer not null default 1,
 created_at timestamptz not null default now()
);
create index if not exists ref_trades_user_time on public.ref_trades(user_id,created_at desc);
create table if not exists public.ref_credit_ledger(
 id bigint generated always as identity primary key,
 user_id uuid not null references public.ref_accounts(user_id),
 market_id uuid references public.ref_markets(id),
 trade_id uuid unique references public.ref_trades(id),
 kind text not null check(kind in ('starting','trade','settlement','void')),
 delta bigint not null,
 created_at timestamptz not null default now()
);
create unique index if not exists ref_credit_start_once on public.ref_credit_ledger(user_id) where kind='starting';
create unique index if not exists ref_credit_settle_once on public.ref_credit_ledger(user_id,market_id) where kind in ('settlement','void');
create table if not exists public.ref_price_points(
 id bigint generated always as identity primary key,
 market_id uuid not null references public.ref_markets(id),
 yes_price numeric not null check(yes_price between 0 and 100),
 created_at timestamptz not null default now()
);
create index if not exists ref_points_market_time on public.ref_price_points(market_id,created_at desc);
create table if not exists public.ref_market_audit(
 id bigint generated always as identity primary key,
 market_id uuid not null references public.ref_markets(id),
 actor uuid references auth.users(id),action text not null,detail text not null,
 created_at timestamptz not null default now()
);
alter table public.ref_accounts enable row level security;
alter table public.ref_markets enable row level security;
alter table public.ref_positions enable row level security;
alter table public.ref_trades enable row level security;
alter table public.ref_credit_ledger enable row level security;
alter table public.ref_price_points enable row level security;
alter table public.ref_market_audit enable row level security;
revoke all on public.ref_accounts,public.ref_markets,public.ref_positions,public.ref_trades,public.ref_credit_ledger,public.ref_price_points,public.ref_market_audit from public,anon,authenticated;
grant select on public.ref_accounts,public.ref_markets,public.ref_positions,public.ref_trades,public.ref_credit_ledger,public.ref_price_points,public.ref_market_audit to authenticated;
drop policy if exists ref_own_account on public.ref_accounts;
create policy ref_own_account on public.ref_accounts for select to authenticated using(user_id=auth.uid() and public.refos_is_developer(auth.uid()));
drop policy if exists ref_markets_read on public.ref_markets;
create policy ref_markets_read on public.ref_markets for select to authenticated using(public.refos_is_developer(auth.uid()));
drop policy if exists ref_positions_read on public.ref_positions;
create policy ref_positions_read on public.ref_positions for select to authenticated using(user_id=auth.uid() and public.refos_is_developer(auth.uid()));
drop policy if exists ref_trades_read on public.ref_trades;
create policy ref_trades_read on public.ref_trades for select to authenticated using(user_id=auth.uid() and public.refos_is_developer(auth.uid()));
drop policy if exists ref_ledger_read on public.ref_credit_ledger;
create policy ref_ledger_read on public.ref_credit_ledger for select to authenticated using(user_id=auth.uid() and public.refos_is_developer(auth.uid()));
drop policy if exists ref_prices_read on public.ref_price_points;
create policy ref_prices_read on public.ref_price_points for select to authenticated using(public.refos_is_developer(auth.uid()));
drop policy if exists ref_audit_read on public.ref_market_audit;
create policy ref_audit_read on public.ref_market_audit for select to authenticated using(public.refos_is_developer(auth.uid()));

create or replace function public._ref_require_developer() returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if auth.uid() is null or not public.refos_is_developer(auth.uid()) then raise exception 'Developer access required for REF.' using errcode='42501';end if;
 return auth.uid();
end $$;
create or replace function public._ref_price(qy numeric,qn numeric,b numeric) returns numeric language sql immutable as $$select 100/(1+exp(greatest(-700::numeric,least(700::numeric,(qn-qy)/b))))$$;
create or replace function public._ref_cost(qy numeric,qn numeric,b numeric) returns numeric language sql immutable as $$select 100*(greatest(qy,qn)+b*ln(exp((qy-greatest(qy,qn))/b)+exp((qn-greatest(qy,qn))/b)))$$;
create or replace function public._ref_quote(m public.ref_markets,p_side text,p_action text,p_quantity integer) returns jsonb language plpgsql stable set search_path=public,pg_temp as $$
declare dy numeric:=0;dn numeric:=0;cost numeric;delta bigint;
begin
 if p_side is null or p_side not in ('yes','no') or p_action is null or p_action not in ('buy','sell') or p_quantity is null or p_quantity not between 1 and 50 then raise exception 'Choose Yes or No, buy or sell, and 1-50 contracts.';end if;
 if m.status<>'open' or m.closes_at<=now() then raise exception 'This market is closed or paused.';end if;
 if p_side='yes' then dy:=p_quantity;else dn:=p_quantity;end if;
 if p_action='sell' then dy:=-dy;dn:=-dn;end if;
 if m.q_yes+dy<0 or m.q_no+dn<0 then raise exception 'Not enough contracts to sell.';end if;
 cost:=public._ref_cost(m.q_yes+dy,m.q_no+dn,m.liquidity)-public._ref_cost(m.q_yes,m.q_no,m.liquidity);
 delta:=case when p_action='buy' then -ceil(cost)::bigint-1 else floor(-cost)::bigint-1 end;
 return jsonb_build_object('creditDelta',delta,'fee',1,'revision',m.revision,'expiresAt',now()+interval '30 seconds','yesPrice',round(public._ref_price(m.q_yes+dy,m.q_no+dn,m.liquidity),2));
end $$;
create or replace function public.ref_bootstrap() returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();inserted integer;
begin
 insert into public.ref_accounts(user_id,alias) values(u,'REF-'||replace(u::text,'-','')) on conflict(user_id) do nothing;
 get diagnostics inserted=row_count;
 if inserted>0 then insert into public.ref_credit_ledger(user_id,kind,delta) values(u,'starting',10000);end if;
 return (select to_jsonb(a) from public.ref_accounts a where user_id=u);
end $$;
create or replace function public.ref_snapshot() returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();result jsonb;
begin
 result:=jsonb_build_object(
 'account',(select to_jsonb(a)||jsonb_build_object('alias','REF-'||left(replace(a.user_id::text,'-',''),8)) from public.ref_accounts a where a.user_id=u),
 'markets',coalesce((select jsonb_agg(to_jsonb(m)||jsonb_build_object('yesPrice',case when m.status='void' then 50 when m.status='settled' then case when m.outcome='yes' then 100 else 0 end else round(public._ref_price(m.q_yes,m.q_no,m.liquidity),2) end,'volume',coalesce((select sum(t.quantity) from public.ref_trades t where t.market_id=m.id),0)) order by m.created_at desc) from public.ref_markets m),'[]'::jsonb),
 'positions',coalesce((select jsonb_agg(to_jsonb(p)) from public.ref_positions p where p.user_id=u),'[]'::jsonb),
 'trades',coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at desc) from (select * from public.ref_trades where user_id=u order by created_at desc limit 100)t),'[]'::jsonb),
 'ledger',coalesce((select jsonb_agg(to_jsonb(l) order by l.id desc) from (select * from public.ref_credit_ledger where user_id=u order by id desc limit 100)l),'[]'::jsonb),
 'chart',coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at) from (select x.*,row_number() over(partition by market_id order by id desc) rn from public.ref_price_points x)p where p.rn<=100),'[]'::jsonb),
 'leaderboard',coalesce((select jsonb_agg(to_jsonb(l) order by l.equity desc) from (select 'REF-'||left(replace(a.user_id::text,'-',''),8) alias,a.user_id=u as me,round(a.credits+coalesce(sum(case when m.status in ('open','paused') then p.yes_qty*public._ref_price(m.q_yes,m.q_no,m.liquidity)+p.no_qty*(100-public._ref_price(m.q_yes,m.q_no,m.liquidity)) else 0 end),0)) equity from public.ref_accounts a left join public.ref_positions p on p.user_id=a.user_id left join public.ref_markets m on m.id=p.market_id group by a.user_id,a.credits order by equity desc limit 25)l),'[]'::jsonb),
 'audit',coalesce((select jsonb_agg(to_jsonb(a) order by a.id desc) from (select market_id,action,detail,created_at,id from public.ref_market_audit order by id desc limit 50)a),'[]'::jsonb),
 'checkedAt',now());
 return result;
end $$;
create or replace function public.ref_quote(p_market uuid,p_side text,p_action text,p_quantity integer) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();m public.ref_markets;
begin
 select * into m from public.ref_markets where id=p_market;if not found then raise exception 'Market not found.';end if;
 return public._ref_quote(m,p_side,p_action,p_quantity);
end $$;
create or replace function public.ref_trade(p_request uuid,p_market uuid,p_side text,p_action text,p_quantity integer,p_revision integer,p_quote_expires timestamptz) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();m public.ref_markets;a public.ref_accounts;p public.ref_positions;t public.ref_trades;q jsonb;delta bigint;dy integer:=0;dn integer:=0;recent integer;
begin
 if p_request is null then raise exception 'A trade request ID is required.';end if;
 select * into m from public.ref_markets where id=p_market for update;if not found then raise exception 'Market not found.';end if;
 select * into a from public.ref_accounts where user_id=u for update;if not found then raise exception 'Start your REF account first.';end if;
 select * into t from public.ref_trades where id=p_request;
 if found then
  if t.user_id is distinct from u or t.market_id is distinct from p_market or t.side is distinct from p_side or t.action is distinct from p_action or t.quantity is distinct from p_quantity then raise exception 'This request ID was used for a different order.';end if;
  return jsonb_build_object('id',t.id,'creditDelta',t.credit_delta,'replayed',true);
 end if;
 if a.paused_until>now() then raise exception 'Your trading break is active.';end if;
 if m.created_by=u then raise exception 'Market creators cannot trade their own markets.';end if;
 if p_revision is null or p_revision<>m.revision or p_quote_expires is null or p_quote_expires<now() or p_quote_expires>now()+interval '31 seconds' then raise exception 'Quote changed or expired. Review a fresh quote.';end if;
 if exists(select 1 from public.ref_trades where user_id=u and created_at>now()-interval '5 seconds') then raise exception 'Please wait 5 seconds between trades.';end if;
 select count(*) into recent from public.ref_trades where user_id=u and created_at>=date_trunc('day',now());
 if recent>=60 then raise exception 'Daily practice limit reached (60 trades). Come back tomorrow.';end if;
 q:=public._ref_quote(m,p_side,p_action,p_quantity);delta:=(q->>'creditDelta')::bigint;
 insert into public.ref_positions(user_id,market_id) values(u,p_market) on conflict do nothing;
 select * into p from public.ref_positions where user_id=u and market_id=p_market for update;
 if p_side='yes' then dy:=case when p_action='buy' then p_quantity else -p_quantity end;else dn:=case when p_action='buy' then p_quantity else -p_quantity end;end if;
 if p.yes_qty+dy<0 or p.no_qty+dn<0 then raise exception 'You cannot sell contracts you do not own.';end if;
 if p.yes_qty+p.no_qty+dy+dn>100 then raise exception 'Practice limit: 100 total contracts per market.';end if;
 if a.credits+delta<0 then raise exception 'Not enough Ref-OS Credits.';end if;
 update public.ref_accounts set credits=credits+delta where user_id=u;
 update public.ref_positions set yes_qty=yes_qty+dy,no_qty=no_qty+dn where user_id=u and market_id=p_market;
 update public.ref_markets set q_yes=q_yes+dy,q_no=q_no+dn,revision=revision+1 where id=p_market;
 insert into public.ref_trades(id,user_id,market_id,side,action,quantity,credit_delta) values(p_request,u,p_market,p_side,p_action,p_quantity,delta);
 insert into public.ref_credit_ledger(user_id,market_id,trade_id,kind,delta) values(u,p_market,p_request,'trade',delta);
 insert into public.ref_price_points(market_id,yes_price) values(p_market,(q->>'yesPrice')::numeric);
 return jsonb_build_object('id',p_request,'creditDelta',delta,'credits',a.credits+delta);
end $$;
create or replace function public.ref_create_market(p_title text,p_description text,p_rules text,p_closes timestamptz) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();id uuid;content text:=lower(concat_ws(' ',p_title,p_description,p_rules));
begin
 if p_title is null or length(trim(p_title)) not between 8 and 150 or p_description is null or length(trim(p_description)) not between 20 and 2000 or p_rules is null or length(trim(p_rules)) not between 30 and 2000 or p_closes is null or p_closes<now()+interval '5 minutes' or p_closes>now()+interval '365 days' then raise exception 'Add a title, description, objective demo settlement rules, and a close time 5 minutes to 365 days away.';end if;
 if content~'(injur|death|self.harm|suicide|disciplin|harass|disqualif|cheat|student.name|real.money|cash.prize|redeem|@)' or content~'[0-9]{10}' then raise exception 'Use community-safe fictional robotics scenarios. No personal, harmful, disciplinary, money or prize markets.';end if;
 if (select count(*) from public.ref_markets where created_by=u and created_at>=date_trunc('day',now()))>=10 then raise exception 'Daily market creation limit reached.';end if;
 insert into public.ref_markets(title,description,resolution_rules,closes_at,created_by) values('DEMO: '||trim(p_title),trim(p_description),trim(p_rules),p_closes,u) returning ref_markets.id into id;
 insert into public.ref_price_points(market_id,yes_price) values(id,50);
 insert into public.ref_market_audit(market_id,actor,action,detail) values(id,u,'created','Fictional demo market created. Rules locked before trading.');
 return id;
end $$;
create or replace function public.ref_pause_market(p_market uuid,p_paused boolean,p_reason text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();m public.ref_markets;
begin
 if p_reason is null or length(trim(p_reason)) not between 10 and 1000 then raise exception 'Add a readable reason (10-1000 characters).';end if;
 select * into m from public.ref_markets where id=p_market for update;if not found or m.status not in ('open','paused') then raise exception 'Only unresolved markets can be paused or resumed.';end if;
 update public.ref_markets set status=case when p_paused then 'paused' else 'open' end,revision=revision+1 where id=p_market;
 insert into public.ref_market_audit(market_id,actor,action,detail) values(p_market,u,case when p_paused then 'paused' else 'resumed' end,trim(p_reason));
end $$;
create or replace function public.ref_settle_market(p_market uuid,p_outcome text,p_reason text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();m public.ref_markets;pos record;payout bigint;
begin
 if p_outcome is null or p_outcome not in ('yes','no','void') or p_reason is null or length(trim(p_reason)) not between 30 and 2000 then raise exception 'Choose Yes, No, or Void and document the fictional scenario result (30-2000 characters).';end if;
 select * into m from public.ref_markets where id=p_market for update;if not found then raise exception 'Market not found.';end if;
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
create or replace function public.ref_take_break() returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=public._ref_require_developer();begin update public.ref_accounts set paused_until=greatest(coalesce(paused_until,now()),now()+interval '24 hours') where user_id=u;end $$;

-- A small fictional opening slate; no fake trade history or fabricated competition results.
insert into public.ref_markets(id,title,description,resolution_rules,closes_at) values
 ('a1100000-0000-4000-8000-000000000001','DEMO: Will Circuit Foxes win the scrimmage?','Fictional teaching scenario: Circuit Foxes play Gear Owls in a simulated robotics scrimmage. No actual teams or results are represented.','Settle Yes only if the documented fictional scenario gives Circuit Foxes a win; a tie is No. An unavailable scenario result is Void (50 RC per contract).',now()+interval '14 days'),
 ('a1100000-0000-4000-8000-000000000002','DEMO: Will the workshop finish three robot builds?','A fictional volunteer workshop challenges three practice groups to complete a basic drivetrain. This is demo data only.','Settle Yes if the fictional workshop report records at least three completed robot builds before its stated deadline. Otherwise No; missing documentation is Void.',now()+interval '14 days'),
 ('a1100000-0000-4000-8000-000000000003','DEMO: Will Gear Owls score 100 skills points?','A fictional team attempts a simulated skills run. This is a practice market, not an actual competition prediction or result.','Settle Yes if the documented fictional skills score is at least 100; otherwise No. Missing or disputed fictional evidence is Void.',now()+interval '21 days') on conflict(id) do nothing;
insert into public.ref_price_points(market_id,yes_price) select id,50 from public.ref_markets m where not exists(select 1 from public.ref_price_points p where p.market_id=m.id);

revoke all on function public._ref_require_developer(),public._ref_price(numeric,numeric,numeric),public._ref_cost(numeric,numeric,numeric),public._ref_quote(public.ref_markets,text,text,integer) from public,anon,authenticated;
revoke all on function public.ref_bootstrap(),public.ref_snapshot(),public.ref_quote(uuid,text,text,integer),public.ref_trade(uuid,uuid,text,text,integer,integer,timestamptz),public.ref_create_market(text,text,text,timestamptz),public.ref_pause_market(uuid,boolean,text),public.ref_settle_market(uuid,text,text),public.ref_take_break() from public,anon;
grant execute on function public.ref_bootstrap(),public.ref_snapshot(),public.ref_quote(uuid,text,text,integer),public.ref_trade(uuid,uuid,text,text,integer,integer,timestamptz),public.ref_create_market(text,text,text,timestamptz),public.ref_pause_market(uuid,boolean,text),public.ref_settle_market(uuid,text,text),public.ref_take_break() to authenticated;
notify pgrst,'reload schema';
commit;
