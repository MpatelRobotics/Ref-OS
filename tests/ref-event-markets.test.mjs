import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {PGlite} from '@electric-sql/pglite';
import {normalizeRefMatches,refEventMarkets} from '../supabase/functions/vex-event-lookup/ref-event-markets.js';
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222',event='33333333-3333-4333-8333-333333333333';
const red=['1A','2A'],blue=['3A','4A'];
const raw=(changes={})=>({id:123,round:2,matchnum:1,instance:1,name:'Qualification 1',scheduled:new Date(Date.now()+3600000).toISOString(),scored:false,started:null,alliances:[{color:'red',score:0,teams:red.map(name=>({team:{name}}))},{color:'blue',score:0,teams:blue.map(name=>({team:{name}}))}],...changes});
test('published match normalization blocks missing times, completion, cancellation and ambiguous identities',()=>{
 assert.equal(normalizeRefMatches([raw()],'v5')[0].reason,null);
 assert.match(normalizeRefMatches([raw({scheduled:null})],'v5')[0].reason,/No verified/);
 assert.match(normalizeRefMatches([raw({started:new Date().toISOString()})],'v5')[0].reason,/started/);
 assert.match(normalizeRefMatches([raw({status:'cancelled'})],'v5')[0].reason,/cancelled/);
 const score=normalizeRefMatches([raw({scored:true})],'v5')[0];assert.equal(score.score.outcome,'no');assert.match(score.reason,/result/);
 assert.ok(normalizeRefMatches([raw(),raw({id:124})],'v5').every(m=>m.reason.includes('Ambiguous')));
});
test('real-market SQL locks the initial estimate, prices virtual trades correctly, closes stale sources and verifies settlement',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${a}'),('${b}');create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;create function public.refos_is_developer(p_user uuid default auth.uid()) returns boolean language sql as $$select p_user in ('${a}'::uuid,'${b}'::uuid)$$;create table events(id uuid primary key);insert into events values('${event}');create table event_settings(event_id uuid,key text,value jsonb);insert into event_settings values('${event}','vex_event','{"code":"RE-V5RC-26-12345"}');`);
 for(const file of ['ref-markets.sql','ref-event-markets.sql','ref-event-markets.sql'])await db.exec(await readFile(new URL('../supabase/'+file,import.meta.url),'utf8'));
 const call=async(name,args=[])=> (await db.query('select '+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as result',args)).rows[0].result;
 const user=async id=>db.exec(`reset role;set test.uid='${id}';set role authenticated;`);
 await user(a);await call('ref_bootstrap');await assert.rejects(call('_ref_import_match_market',[a,'{}']),/permission denied/);
 const payload={eventId:event,division:1,matchId:123,phase:'qual',num:1,code:'RE-V5RC-26-12345',red,blue,scheduledAt:new Date(Date.now()+3600000).toISOString(),verifiedAt:new Date().toISOString(),forecast:{yesEstimate:63,teams:[],sources:['Emcee','VEX']},title:'Demo actual event / Q1: Will red outscore blue?'};
 await db.exec('reset role;set role service_role;');const id=await call('_ref_import_match_market',[a,JSON.stringify(payload)]);assert.equal(await call('_ref_import_match_market',[a,JSON.stringify({...payload,forecast:{yesEstimate:20}})]),id);
 await user(a);let snap=await call('ref_snapshot');let m=snap.markets.find(m=>m.id===id);assert.equal(m.demo,false);assert.equal(m.yesPrice,63);assert.equal(Number(m.prior_yes),.63);assert.equal(Number(m.q_yes),0);assert.equal(Number(m.q_no),0);assert.equal(snap.chart.filter(p=>p.market_id===id).length,1);
 let q=await call('ref_quote',[id,'yes','buy',1]);assert.equal(q.creditDelta,-65);const order=['50000000-0000-4000-8000-000000000001',id,'yes','buy',1,q.revision,q.expiresAt];const trade=await call('ref_trade',order);assert.equal(trade.credits,9935);
 await db.exec(`reset role;update ref_markets set source_verified_at=now()-interval '2 minutes' where id='${id}';set role authenticated;`);await assert.rejects(call('ref_quote',[id,'yes','buy',1]),/verification expired/);
 await db.exec('reset role;set role service_role;');await call('_ref_verify_match_market',[id,new Date().toISOString(),null,payload.scheduledAt]);await user(a);snap=await call('ref_snapshot');assert.equal(snap.markets.find(m=>m.id===id).revision,1);assert.ok(Number(snap.markets.find(m=>m.id===id).yesPrice)>63);
 await assert.rejects(call('_ref_verify_match_market',[id,new Date().toISOString(),JSON.stringify({kind:'score',outcome:'yes'}),null]),/permission denied/);
 await db.exec('reset role;set role service_role;');await call('_ref_verify_match_market',[id,new Date().toISOString(),JSON.stringify({kind:'score',redScore:100,blueScore:90,outcome:'yes'}),new Date().toISOString()]);await user(a);await assert.rejects(call('ref_quote',[id,'yes','buy',1]),/Trading is closed/);await assert.rejects(call('ref_settle_market',[id,'yes','Published VEX score confirms red has outscored blue.']),/traded this market/);
 await user(b);await call('ref_bootstrap');await assert.rejects(call('ref_settle_market',[id,'no','Attempt to settle contrary to the published VEX score.']),/verified published/);await call('ref_settle_market',[id,'yes','Published VEX score confirms red has outscored blue.']);await assert.rejects(call('ref_settle_market',[id,'yes','Published VEX score confirms red has outscored blue.']),/already settled/);
 await user(a);snap=await call('ref_snapshot');assert.equal(Number(snap.account.credits),10035);assert.equal(snap.ledger.filter(l=>l.market_id===id&&l.kind==='settlement').length,1);
 }finally{await db.close();}
});
test('event-market endpoint derives predictions on server and refuses client invented matches',async()=>{
 const no=await refEventMarkets({}, {rpc:async()=>({data:false})}, {from:()=>assert.fail('must not query')},'');assert.equal(no.status,403);
 const client={rpc:async()=>({data:true}),auth:{getUser:async()=>({data:{user:{id:a}}})}};let imported;
 const admin={from:table=>{const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:{value:{code:'RE-V5RC-26-12345'}}}),in:async()=>({data:[...red,...blue].map((number,i)=>({number,data:{record:{wins:i<2?8:2,losses:i<2?2:8,ties:0}},updated_at:'2026-12-21'}))})};return q;},rpc:async(name,args)=>{assert.equal(name,'_ref_import_match_market');imported=args.p_payload;return {data:'market-id'};}};
 const feed={code:'RE-V5RC-26-12345',eventName:'Actual event',division:1,divisions:[{id:1,name:'Division 1'}],matches:normalizeRefMatches([raw()],'v5'),rankings:[],checkedAt:new Date().toISOString()};
 const request={eventId:event,division:1,operation:'import',matchIds:[123],yesEstimate:90};const response=await refEventMarkets(request,client,admin,'token',async()=>feed);assert.equal(response.status,200);assert.notEqual(imported.forecast.yesEstimate,90);assert.deepEqual(imported.red,red);assert.equal(imported.matchId,123);
 assert.equal((await refEventMarkets({...request,matchIds:[999]},client,admin,'token',async()=>feed)).status,400);
});

test('verification pauses reassigned matches and missing stats preparation is limited to the selected match',async()=>{
 const client={rpc:async()=>({data:true}),auth:{getUser:async()=>({data:{user:{id:a}}})}};
 const m={id:a,demo:false,event_id:event,vex_code:'RE-V5RC-26-12345',vex_division:1,vex_match_id:123,red_teams:red,blue_teams:blue,match_phase:'qual',match_num:1};let saved,lookups=[],writes=[];
 const feed={code:m.vex_code,eventName:'Actual event',division:1,divisions:[{id:1,name:'One'}],matches:normalizeRefMatches([raw()],'v5'),rankings:[],checkedAt:new Date().toISOString()};
 const admin={from:table=>{const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:table==='ref_markets'?m:{value:{code:m.vex_code}}}),in:async()=>({data:[{number:'1A',data:{record:{wins:8,losses:2,ties:0}}}]}),upsert:async value=>{writes.push(value);return {};}};return q;},rpc:async(name,args)=>{saved=args;return {};}};
 let response=await refEventMarkets({operation:'verify',marketId:a},client,admin,'token',async()=>({...feed,matches:[{...feed.matches[0],red:['9A','2A']}]}));
 assert.equal(response.status,200);assert.equal(saved.p_result.kind,'reassigned');assert.equal(saved.p_market,a);
 response=await refEventMarkets({operation:'prepare',eventId:event,division:1,matchIds:[123]},client,admin,'token',async()=>feed,async number=>{lookups.push(number);return {record:{wins:5,losses:5,ties:0}};});
 assert.equal(response.status,200);assert.deepEqual(lookups,['2A','3A','4A']);assert.equal(writes.length,3);assert.ok(writes.every(w=>w.event_id===event&&w.event_code===m.vex_code));
 response=await refEventMarkets({operation:'prepare',eventId:event,division:1,matchIds:[999]},client,admin,'token',async()=>feed,()=>assert.fail('invalid match must not load stats'));assert.equal(response.status,400);
});
