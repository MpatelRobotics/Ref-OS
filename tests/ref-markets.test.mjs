import test from 'node:test';import assert from 'node:assert/strict';import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';
import {estimateRefForecast} from '../supabase/functions/_shared/refForecast.js';
import {refForecast} from '../supabase/functions/vex-event-lookup/ref-forecast.js';
import {portfolioValue} from '../ref-markets/lib/portfolio.js';
const alice='11111111-1111-4111-8111-111111111111',bob='22222222-2222-4222-8222-222222222222',admin='33333333-3333-4333-8333-333333333333',outsider='44444444-4444-4444-8444-444444444444';
const market='a1100000-0000-4000-8000-000000000001';
test('REF credits, ownership, idempotency, slippage, limits, authorization and immutable settlement',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${alice}'),('${bob}'),('${admin}'),('${outsider}');create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;create function public.refos_is_developer(p_user uuid default auth.uid()) returns boolean language sql as $$select p_user in ('${alice}'::uuid,'${bob}'::uuid,'${admin}'::uuid)$$;`);
 const sql=await readFile(new URL('../supabase/ref-markets.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
 const user=async id=>db.exec(`reset role;set test.uid='${id}';set role authenticated;`);
 const rpc=async(name,params=[])=>{const placeholders=params.map((_,i)=>'$'+(i+1)).join(',');return (await db.query(`select ${name}(${placeholders}) result`,params)).rows[0].result;};
 await user(outsider);await assert.rejects(rpc('ref_bootstrap'),/Developer access required/);assert.equal((await db.query('select * from ref_markets')).rows.length,0);await assert.rejects(rpc('ref_quote',[market,'yes','buy',1]),/Developer access/);
 await user(alice);assert.equal((await rpc('ref_bootstrap')).credits,10000);assert.equal((await rpc('ref_bootstrap')).credits,10000);assert.equal((await rpc('ref_snapshot')).ledger.length,1);
 await assert.rejects(db.query('update ref_accounts set credits=999999'),/permission denied/);
 const quote=()=>rpc('ref_quote',[market,'yes','buy',1]);const q=await quote();const request='50000000-0000-4000-8000-000000000001';
 const order=[request,market,'yes','buy',1,q.revision,q.expiresAt];const traded=await rpc('ref_trade',order);assert.ok(traded.creditDelta<0);assert.equal(traded.credits,10000+Number(traded.creditDelta));
 assert.equal((await rpc('ref_trade',order)).replayed,true);await assert.rejects(rpc('ref_trade',[request,market,'no','buy',1,q.revision,q.expiresAt]),/different order/);
 await assert.rejects(rpc('ref_trade',['50000000-0000-4000-8000-000000000002',market,'yes','buy',1,q.revision,q.expiresAt]),/Quote changed/);
 const current=await quote();await assert.rejects(rpc('ref_trade',['50000000-0000-4000-8000-000000000003',market,'yes','buy',1,current.revision,current.expiresAt]),/wait 5 seconds/);
 await db.exec("reset role;update ref_trades set created_at=now()-interval '1 minute';set role authenticated;");
 const sellQuote=await rpc('ref_quote',[market,'yes','sell',1]);await assert.rejects(rpc('ref_trade',['50000000-0000-4000-8000-000000000004',market,'yes','sell',2,sellQuote.revision,sellQuote.expiresAt]),/sell|contracts/);
 await db.exec(`reset role;update ref_accounts set credits=1 where user_id='${alice}';set role authenticated;`);
 const low=await quote();await assert.rejects(rpc('ref_trade',['50000000-0000-4000-8000-000000000005',market,'yes','buy',1,low.revision,low.expiresAt]),/Not enough/);
 await db.exec(`reset role;update ref_accounts set credits=${traded.credits} where user_id='${alice}';set role authenticated;`);
 await rpc('ref_take_break');const pause=await quote();await assert.rejects(rpc('ref_trade',['50000000-0000-4000-8000-000000000006',market,'yes','buy',1,pause.revision,pause.expiresAt]),/break is active/);
 await user(bob);await rpc('ref_bootstrap');assert.equal((await rpc('ref_snapshot')).trades.length,0);assert.equal((await db.query('select * from ref_credit_ledger')).rows.length,1);
 const own=await rpc('ref_create_market',['Will the demo robots finish?','Fictional teaching scenario for a practice workshop.','Yes if three fictional robots complete their builds; otherwise No. Missing evidence is Void.',new Date(Date.now()+86400000).toISOString()]);const ownQ=await rpc('ref_quote',[own,'yes','buy',1]);await assert.rejects(rpc('ref_trade',['50000000-0000-4000-8000-000000000007',own,'yes','buy',1,ownQ.revision,ownQ.expiresAt]),/creators cannot trade/);
 await assert.rejects(rpc('ref_create_market',['Will a student be injured?','This is not appropriate for the robotics community.','Settle according to a personal injury report for a student.',new Date(Date.now()+86400000).toISOString()]),/community-safe/);
 await user(admin);await rpc('ref_bootstrap');await assert.rejects(rpc('ref_settle_market',[market,'yes','The fictional scrimmage report clearly records Circuit Foxes winning.']),/close time/);
 await db.exec("reset role;update ref_markets set closes_at=now()-interval '1 minute' where id='"+market+"';set role authenticated;");
 await user(alice);await assert.rejects(rpc('ref_settle_market',[market,'yes','The fictional report clearly records Circuit Foxes winning.']),/traded this market/);
 await user(admin);await rpc('ref_settle_market',[market,'yes','The fictional scrimmage report clearly records Circuit Foxes winning.']);await assert.rejects(rpc('ref_settle_market',[market,'yes','The same fictional result is being submitted a second time.']),/already settled/);
 await user(alice);const final=await rpc('ref_snapshot');assert.equal(Number(final.account.credits),Number(traded.credits)+100);assert.equal(final.ledger.filter(l=>l.kind==='settlement').length,1);assert.equal(final.markets.find(m=>m.id===market).yesPrice,100);await assert.rejects(rpc('ref_quote',[market,'yes','buy',1]),/closed or paused/);

 await user(bob);const another='a1100000-0000-4000-8000-000000000003';
 const submit=async(n,amount=50,action='buy')=>{const q=await rpc('ref_quote',[another,'yes',action,amount]);return rpc('ref_trade',[`60000000-0000-4000-8000-${String(n).padStart(12,'0')}`,another,'yes',action,amount,q.revision,q.expiresAt]);};
 const initialCycle=await submit(10,1);await db.exec("reset role;update ref_trades set created_at=now()-interval '1 minute';set role authenticated;");const exited=await submit(11,1,'sell');assert.ok(exited.creditDelta>0);assert.ok(Number(initialCycle.creditDelta)+Number(exited.creditDelta)<0);await db.exec("reset role;update ref_trades set created_at=now()-interval '1 minute';set role authenticated;");
 await submit(1);await db.exec("reset role;update ref_trades set created_at=now()-interval '1 minute';set role authenticated;");await submit(2);await db.exec("reset role;update ref_trades set created_at=now()-interval '1 minute';set role authenticated;");await assert.rejects(submit(3,1),/100 total contracts/);
 const beforeVoid=Number((await rpc('ref_snapshot')).account.credits);await db.exec("reset role;update ref_markets set closes_at=now()-interval '1 minute' where id='"+another+"';set role authenticated;");await user(admin);await rpc('ref_settle_market',[another,'void','The fictional scenario evidence was unavailable at the published deadline.']);await user(bob);assert.equal(Number((await rpc('ref_snapshot')).account.credits),beforeVoid+5000);
 const open='a1100000-0000-4000-8000-000000000002';await db.exec(`reset role;insert into ref_trades(id,user_id,market_id,side,action,quantity,credit_delta,created_at) select gen_random_uuid(),'${bob}','${open}','yes','buy',1,-51,now()-interval '1 minute' from generate_series(1,60);set role authenticated;`);const daily=await rpc('ref_quote',[open,'yes','buy',1]);await assert.rejects(rpc('ref_trade',['60000000-0000-4000-8000-000000000004',open,'yes','buy',1,daily.revision,daily.expiresAt]),/Daily practice limit/);
 await db.exec('reset role;set role anon;');await assert.rejects(rpc('ref_snapshot'),/permission denied/);
 }finally{await db.close();}
});
test('forecast uses real supplied records, refuses missing samples, and is bounded',()=>{
 const season=[{number:'R',data:{record:{wins:8,losses:2,ties:0}}},{number:'B',data:{record:{wins:2,losses:8,ties:0}}}];const result=estimateRefForecast(['R'],['B'],season,[]);assert.ok(result.yesEstimate>50&&result.yesEstimate<=90);assert.equal(estimateRefForecast(['R'],['MISSING'],season,[]).yesEstimate,null);assert.equal(estimateRefForecast(['R'],['B'],[],[]).yesEstimate,null);
 const equal=estimateRefForecast(['R'],['R'],season,[]);assert.equal(equal.yesEstimate,50);
});
test('portfolio marks open contracts once and excludes paid settled positions',()=>{
 const data={account:{credits:9000},markets:[{id:'open',status:'open',yesPrice:60},{id:'done',status:'settled',yesPrice:100}],positions:[{market_id:'open',yes_qty:2,no_qty:1},{market_id:'done',yes_qty:100,no_qty:0}]};assert.deepEqual(portfolioValue(data),{cash:9000,open:160,total:9160,change:-840});
});

test('event forecast backend verifies developer access and labels genuine supplied data',async()=>{
 const denied=await refForecast({}, {rpc:async()=>({data:false})}, {from:()=>assert.fail('must not query private cache')},'test');assert.equal(denied.status,403);
 const admin={from:table=>{const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:{value:{code:'RE-V5RC-26-12345',division:1}}}),in:async()=>({data:table==='teams'?[{number:'1A'},{number:'2A'}]:[{number:'1A',data:{record:{wins:8,losses:2,ties:0}},updated_at:'2026-12-21'},{number:'2A',data:{record:{wins:2,losses:8,ties:0}},updated_at:'2026-12-21'}]})};return q;}};
 const result=await refForecast({eventId:alice,red:['1A'],blue:['2A']},{rpc:async()=>({data:true})},admin,'secret',async(code,division,token,fetcher,kind)=>{assert.equal(kind,'rankings');assert.equal(division,1);return {program:'v5',rankings:[],divisions:[{id:1,name:'Demo'}]};});
 assert.equal(result.status,200);assert.equal(result.body.sourceType,'actual_competition_data');assert.equal(result.body.officialResult,false);assert.ok(result.body.yesEstimate>50);assert.equal(JSON.stringify(result.body).includes('secret'),false);
});
