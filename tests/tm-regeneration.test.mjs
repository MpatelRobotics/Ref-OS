import test from 'node:test';
import assert from 'node:assert/strict';
import {applyTmSnapshot} from '../src/tmApplySnapshot.js';
import {normalizeTmSnapshot} from '../src/tmSnapshot.js';
import {changedSchedulePairings} from '../src/vexScoreSync.js';
import {tmScheduleState} from '../src/tmScheduleSync.js';
const row=(num,red=['1A','2B'])=>({phase:'qual',num,red,blue:['3C','4D'],field:'Field 1'});
const snapshot=matches=>({teams:[],rankings:[],skills:[],matches,scores:[],scheduleComplete:true});
test('regenerated assignments reconcile before matching scores; retries do not remember failed writes',async()=>{
 let matches=[{...row(1),redScore:90,blueScore:10}],fail=true;const hashes={},calls=[];
 const api={listTeams:async()=>[],listMatches:async()=>structuredClone(matches),upsertEventSetting:async()=>{},reconcileTmSchedule:async(event,expected,rows)=>{calls.push(event);assert.deepEqual(expected,matches);if(fail)throw Error('conflict');matches=rows.map(r=>({...r,redScore:null,blueScore:null}));return {added:0,updated:1,removed:0};},updateExistingVexScore:async(_,r)=>{assert.deepEqual(r.existing.red,['5E','6F']);matches[0].redScore=r.redScore;return 1;}};
 const s=snapshot([row(1,['5E','6F'])]);s.scores=[{...s.matches[0],redScore:20,blueScore:0}];
 const options={api,eventId:'scoped-event',includeSchedule:true,hashes,current:()=>true};
 await assert.rejects(applyTmSnapshot(s,options),/conflict/);assert.equal(hashes.schedule,undefined);
 fail=false;assert.match(await applyTmSnapshot(s,options),/1 schedule matches updated/);assert.equal(matches[0].redScore,20);await applyTmSnapshot(s,options);assert.deepEqual(calls,['scoped-event','scoped-event']);
});
test('incomplete snapshots and scores-only sync never replace existing schedules',async()=>{
 let replaced=0;const api={listTeams:async()=>[],listMatches:async()=>[row(1)],upsertEventSetting:async()=>{},reconcileTmSchedule:async()=>{replaced++;}};
 await applyTmSnapshot({...snapshot([row(1,['5E','6F'])]),scheduleComplete:false},{api,eventId:'e',includeSchedule:true,hashes:{},current:()=>true});
 await applyTmSnapshot(snapshot([row(1,['5E','6F'])]),{api,eventId:'e',includeSchedule:false,hashes:{},current:()=>true});assert.equal(replaced,0);
});
test('completeness detects invalid/duplicate selected-session matches but ignores other sessions',()=>{
 const m=(session=0)=>({matchInfo:{matchTuple:{session,round:'QUAL',instance:1,match:1},alliances:[{teams:[{number:'1A'},{number:'2B'}]},{teams:[{number:'3C'},{number:'4D'}]}]}});
 const data={event:{name:'Demo'},teams:[],rankings:[],skills:[],matches:[m(),m(1)]};assert.equal(normalizeTmSnapshot(data,0).scheduleComplete,true);
 data.matches.push(m());assert.equal(normalizeTmSnapshot(data,0).scheduleComplete,false);
 data.matches=[m(),{matchInfo:{matchTuple:{session:0,round:'QUAL',match:2}}}];assert.equal(normalizeTmSnapshot(data,0).scheduleComplete,false);
 data.matches=[];assert.equal(normalizeTmSnapshot(data,0).scheduleComplete,false);
});
test('schedule comparison is stable and preserves scored zeroes',()=>{
 assert.deepEqual(tmScheduleState([{...row(2),redScore:0},row(1)]).map(r=>[r.num,r.redScore,r.field]),[[1,null,'Field 1'],[2,0,'Field 1']]);
});
test('a concurrent schedule change is reread and retried once without stopping sync',async()=>{
 let calls=0,reads=0;
 const api={listTeams:async()=>[],upsertEventSetting:async()=>{},listMatches:async()=>{reads++;return [row(1)];},reconcileTmSchedule:async()=>{if(++calls===1)throw Object.assign(Error('concurrent edit'),{code:'40001'});return {added:0,updated:0,removed:0};}};
 const options={api,eventId:'event',includeSchedule:true,hashes:{},current:()=>true};const s=snapshot([row(1)]);
 await applyTmSnapshot(s,options);assert.equal(calls,2);assert.equal(reads,3);
 // Score-only changes must not rewrite the saved schedule manifest.
 s.matches[0].redScore=10;s.matches[0].blueScore=0;await applyTmSnapshot(s,options);assert.equal(calls,2);
});

test('schedule warning ignores first imports, scores, fields and alliance team order',()=>{
 assert.equal(changedSchedulePairings([], [row(1)]).length,0);
 assert.equal(changedSchedulePairings([row(1)], [{...row(1),field:'Field 2',redScore:20,red:['2B','1A']}]).length,0);
 assert.equal(changedSchedulePairings([row(1)], [row(1,['5E','6F'])]).length,1);
 assert.equal(changedSchedulePairings([row(1)], [row(1,['5E','6F']),row(1)]).length,0);
});
test('TM warns once after successful regeneration and also for removed matches',async()=>{
 let matches=[row(1)],notices=0,removed=0;
 const api={listTeams:async()=>[],upsertEventSetting:async()=>{},listMatches:async()=>structuredClone(matches),reconcileTmSchedule:async(_,expected,rows)=>{matches=rows;return {added:0,updated:1,removed};}};
 const options={api,eventId:'event',includeSchedule:true,hashes:{},current:()=>true,onScheduleRegenerated:()=>notices++};
 await applyTmSnapshot(snapshot([row(1,['5E','6F'])]),options);assert.equal(notices,1);
 await applyTmSnapshot(snapshot([row(1,['5E','6F'])]),options);assert.equal(notices,1);
 await applyTmSnapshot(snapshot([{...row(1,['5E','6F']),field:'Field 2'}]),options);assert.equal(notices,1);
 removed=1;await applyTmSnapshot(snapshot([row(2)]),options);assert.equal(notices,2);
});
