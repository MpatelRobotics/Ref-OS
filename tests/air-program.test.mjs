import test from 'node:test';
import assert from 'node:assert/strict';
import {eventCodeProgram,detectCompetitionProgram,assertEventCodeProgram} from '../supabase/functions/_shared/competitionProgram.js';
import {normalizeTmSnapshot} from '../src/tmSnapshot.js';
import {mapVexScores,mapVexRankings} from '../supabase/functions/vex-event-lookup/matches.js';
import {planMissingVexMatches} from '../src/vexScoreSync.js';
import {AIR_RULES} from '../src/airRules.js';
import {vexEventLink} from '../src/vexEventLink.js';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';

test('AIR is a distinct program with official links and its own rule codes',()=>{
 assert.equal(eventCodeProgram('VE-AIR-26-66967'),'air');assert.equal(detectCompetitionProgram({program:'VEX AIR Drone Competition'}),'air');
 assert.doesNotThrow(()=>assertEventCodeProgram('VE-AIR-26-66967','air'));
 for(const code of ['VE-V5-26-12345','VE-IQ-26-12345','VE-U-26-12345'])assert.throws(()=>assertEventCodeProgram(code,'air'));
 assert.match(vexEventLink('VE-AIR-26-66967'),/vex-air-drone-competition/);
 assert.equal(AIR_RULES.length,86);assert.equal(new Set(AIR_RULES.map(r=>r.code)).size,86);
 assert.equal(AIR_RULES.find(r=>r.code==='GG12').desc,'Automatic timeout conditions');
 assert.equal(AIR_RULES.find(r=>r.code==='D11').category,'Drone inspection');
 assert.equal(AIR_RULES.some(r=>r.code==='SG13'),false);
});
test('AIR imports two partners and shared zero while rejecting opposing scores and wrong programs',()=>{
 const data={event:{name:'AIR',code:'VE-AIR-26-66967'},teams:[{number:'123A'},{number:'456B'}],rankings:[{rank:1,alliance:{teams:[{number:'123A'}]},averageScore:18,matchesPlayed:4}],skills:[],matches:[{matchInfo:{state:'SCORED',matchTuple:{round:'QUAL',session:0,division:1,instance:1,match:1},alliances:[{teams:[{number:'123A'}]},{teams:[{number:'456B'}]}]},finalScore:[0,0]}]};
 const snapshot=normalizeTmSnapshot(data,undefined,'air');assert.deepEqual(snapshot.matches[0].red,['123A','456B']);assert.deepEqual(snapshot.matches[0].blue,[]);assert.equal(snapshot.matches[0].blueScore,null);assert.equal(snapshot.matches[0].redScore,0);assert.equal(snapshot.matches[0].program,'air');assert.equal(snapshot.rankings[0].avgPoints,18);
 assert.equal(planMissingVexMatches([],snapshot.matches,'air').length,1);assert.equal(planMissingVexMatches([],snapshot.matches,'v5').length,0);
 assert.throws(()=>normalizeTmSnapshot({...data,event:{...data.event,code:'VE-V5-26-12345'}},undefined,'air'));
 assert.equal(normalizeTmSnapshot({...data,matches:[{...data.matches[0],finalScore:[10,5]}]},undefined,'air').matches.length,0);
 const row={round:2,matchnum:1,instance:1,scored:true,alliances:[{color:'red',score:0,teams:[{team:{name:'123A'}}]},{color:'blue',score:0,teams:[{team:{name:'456B'}}]}]};
 assert.equal(mapVexScores([row],true,'air')[0].blueScore,null);assert.equal(mapVexScores([row],true,'air')[0].program,'air');assert.equal(mapVexRankings([{team:{name:'123A'},rank:1,average_points:12}], 'air')[0].avgPoints,12);
});
test('AIR metadata migration preserves public visibility and signed-in access gates',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create table events(id uuid);create table event_settings(event_id uuid,key text,value jsonb);insert into events values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');insert into event_settings values('11111111-1111-4111-8111-111111111111','vex_event','{"code":"VE-AIR-26-66967"}');create function has_event_role(uuid,text[]) returns boolean language sql as $$select $1='11111111-1111-4111-8111-111111111111'::uuid$$;create function list_refos_events() returns table(event_id uuid) language sql as $$select '11111111-1111-4111-8111-111111111111'::uuid$$;`);
 const sql=readFileSync(new URL('../supabase/air-competition-program.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
 assert.equal((await db.query(`select get_event_competition_program('11111111-1111-4111-8111-111111111111') as program`)).rows[0].program,'air');
 assert.equal((await db.query(`select get_event_competition_program('22222222-2222-4222-8222-222222222222') as program`)).rows[0].program,null);
 assert.deepEqual((await db.query('select * from list_refos_event_programs()')).rows,[{event_id:'11111111-1111-4111-8111-111111111111',program:'air'}]);
 }finally{await db.close();}
});
