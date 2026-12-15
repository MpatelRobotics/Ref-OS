import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeEmceeStats,fetchEmceeStats} from '../supabase/functions/vex-event-lookup/emcee-stats.js';
import {loadEmceeTeamStats,preloadSavedEmceeStats} from '../supabase/functions/vex-event-lookup/emcee-handler.js';
const team={id:7,number:'123A',team_name:'Test',program:{id:1},organization:'School',location:{city:'Town',country:'US'}};
const event={id:9,sku:'RE-V5RC-26-4671',program:{id:1},season:{id:204,name:'Override'}};
const match=(score,other,scored=false)=>({round:2,event:{id:9},scored,alliances:[{color:'red',score,teams:[{team:{id:7}}]},{color:'blue',score:other,teams:[{team:{id:8}}]}]});
test('season summary uses the team alliance, deduplicated qualification records and same-event skills',()=>{
 const rank={event:{id:9},division:{id:1},rank:2,wins:3,losses:1,ties:1};
 const stats=summarizeEmceeStats({team,event,rankings:[rank,rank,{event:{id:10},rank:1,wins:0,losses:0,ties:0}],matches:[match(50,900),match(0,0),{...match(999,0),round:1}],skills:[{event:{id:9},type:'driver',score:100},{event:{id:10},type:'programming',score:80},{event:{id:9},type:'programming',score:20},{event:{id:9},type:'driver',score:70}],awards:[{title:'Excellence',event:{id:9}}],events:[{id:9,name:'Example',start:'2026-12-01'}]});
 assert.deepEqual(stats.record,{wins:3,losses:1,ties:1});assert.equal(stats.winPercentage,60);assert.equal(stats.averageQualificationRank,2);assert.equal(stats.highestMatchScore,50);assert.equal(stats.averageMatchScore,50);assert.deepEqual(stats.skills,{driving:100,autonomous:80,combined:120});assert.equal(stats.awards[0].event,'Example');
});
test('no published results stay unavailable; legitimate scored zeroes stay zero',()=>{
 const empty=summarizeEmceeStats({team,event});assert.equal(empty.record,null);assert.equal(empty.highestMatchScore,null);assert.equal(empty.averageQualificationRank,null);assert.equal(empty.skills.combined,null);
 assert.equal(summarizeEmceeStats({team,event,matches:[match(0,0,true)]}).highestMatchScore,0);
});
test('lookup derives season and program from the linked event and paginates every team resource',async()=>{
 const seen=[];const fetcher=async(url)=>{seen.push(url);const path=url.pathname.split('/api/v2/')[1];let rows=path==='events'?[event]:path==='teams'?[team]:[];if(path.startsWith('teams/7/'))assert.equal(url.searchParams.get('season[]'),'204');if(path==='teams')assert.equal(url.searchParams.get('program[]'),'1');return {ok:true,json:async()=>({data:rows,meta:{last_page:1}})};};
 const stats=await fetchEmceeStats('123A',event.sku,'own-server-token',fetcher,new Date('2026-12-15'),async()=>{});assert.equal(stats.season.id,204);assert.equal(seen.length,7);assert.equal(stats.number,'123A');assert.ok(seen.every(url=>url.origin==='https://events.vex.com'));
 await assert.rejects(()=>fetchEmceeStats('123A',event.sku,'token',async()=>({ok:true,json:async()=>({data:[],meta:{last_page:11}})}),new Date(),async()=>{}),/incomplete/);
});
const eid='11111111-1111-4111-8111-111111111111';
function clientFor(role){return {from(table){const q={select(){return q;},eq(){return q;},is(){return q;},maybeSingle:async()=>({data:table==='event_members'?{role}:table==='events'?{id:eid}:table==='teams'?{number:'123A'}:{value:{code:event.sku}}})};return q;}};}
test('only an actual Emcee membership may request or read cached stats',async()=>{
 let lookups=0;const admin={from(){throw Error('Cache must not be accessed');}};
 for(const role of ['ref','admin','inspection','judge','division_manager','skills_display',null]){const result=await loadEmceeTeamStats({eventId:eid,number:'123A'},clientFor(role),admin,'user','token',async()=>{lookups++;});assert.equal(result.status,403);}assert.equal(lookups,0);
});
test('an Emcee receives cached data and stale cache on an upstream failure',async()=>{
 let old=false;const admin={from(){const q={select(){return q;},eq(){return q;},maybeSingle:async()=>({data:{event_code:event.sku,updated_at:new Date(Date.now()-(old?7200000:0)).toISOString(),data:{number:'123A',checkedAt:'2026-12-15'}}})};return q;}};
 const request=()=>loadEmceeTeamStats({eventId:eid,number:'123A',refresh:old},clientFor('emcee'),admin,'user','token',async()=>{throw Error('VEX offline');});
 assert.equal((await request()).body.stale,undefined);old=true;assert.equal((await request()).body.stale,true);
});
test('old server snapshots never trigger VEX refresh unless explicitly requested',async()=>{
 let calls=0;const admin={from(){const q={select(){return q;},eq(){return q;},maybeSingle:async()=>({data:{event_code:event.sku,updated_at:'2000-01-01',data:{number:'123A',version:1}}}),upsert:async()=>({})};return q;}};
 const lookup=async()=>{calls++;return {number:'123A',version:2};};
 assert.equal((await loadEmceeTeamStats({eventId:eid,number:'123A'},clientFor('emcee'),admin,'user','token',lookup)).body.version,1);assert.equal(calls,0);
 assert.equal((await loadEmceeTeamStats({eventId:eid,number:'123A',refresh:true},clientFor('emcee'),admin,'user','token',lookup)).body.version,2);assert.equal(calls,1);
});
test('bulk preload verifies the Emcee role and returns only saved current-event team stats',async()=>{
 for(const role of ['ref','admin','skills_display'])assert.equal((await preloadSavedEmceeStats({eventId:eid},clientFor(role),{from(){throw Error('Should not read');}},'user')).status,403);
 const base=clientFor('emcee');const client={from(table){const q=base.from(table);q.order=()=>q;q.range=async()=>({data:[{number:'123A'}]});return q;}};
 const admin={from(){const q={select(){return q;},eq(){return q;},order(){return q;},range:async()=>({data:[{number:'123A',data:{number:'123A'}},{number:'DELETED',data:{number:'DELETED'}}]})};return q;}};
 const result=await preloadSavedEmceeStats({eventId:eid},client,admin,'user');assert.deepEqual(result.body.teams,[{number:'123A',data:{number:'123A'}}]);
});
