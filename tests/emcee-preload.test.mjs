import test from 'node:test';
import assert from 'node:assert/strict';
import {createEmceeStatsStore,eliminationStatsTeams} from '../src/emceeStatsCache.js';
function setup(options={}){let clock=0,version=1;const calls=[],disk=new Map();const store=createEmceeStatsStore({now:()=>clock,pause:async ms=>{clock+=ms;},read:async k=>disk.get(k),write:async(k,v)=>{disk.set(k,v);},request:async body=>{calls.push({...body,time:clock});return body.action==='emcee-preload'?{teams:[]}:{number:body.number,version};},...options});return {store,calls,disk,setClock:v=>{clock=v;},setVersion:v=>{version=v;}};}
test('preload warms the roster once, persists it and never expires on navigation or time',async()=>{
 const s=setup();await s.store.preload('event',['A','B','A'],{code:'season1'});assert.equal(s.calls.length,3);s.setClock(100*86400000);await s.store.load('event','A',{code:'season1'});await s.store.preload('event',['A','B'],{code:'season1'});assert.equal(s.calls.length,3);
 const restored=setup({read:async key=>s.disk.get(key)});assert.equal((await restored.store.load('event','A',{code:'season1'})).version,1);assert.equal(restored.calls.length,0);
 assert.ok(s.calls.slice(1).every((call,i)=>call.time-s.calls[i].time>=2300));
});
test('explicit refresh replaces saved data and notifies already-open cards',async()=>{
 const s=setup();await s.store.preload('e',['A'],{code:'c'});s.setVersion(2);const versions=[];const unsubscribe=s.store.subscribe('e','A',data=>versions.push(data.version),{code:'c'});await s.store.preload('e',['A'],{code:'c',refresh:true});assert.equal(s.store.peek('e','A',{code:'c'}).version,2);assert.deepEqual(versions,[2]);assert.equal(s.calls.at(-1).refresh,true);unsubscribe();
});
test('bulk server snapshots fill missing teams without replacing a saved local snapshot',async()=>{
 const s=setup({request:async body=>body.action==='emcee-preload'?{teams:[{number:'A',data:{number:'A',version:2}},{number:'B',data:{number:'B',version:2}}]}:{number:'A',version:1}});
 await s.store.load('e','A');await s.store.preload('e',['A','B']);assert.equal(s.store.peek('e','A').version,1);assert.equal(s.store.peek('e','B').version,2);
});
test('opening a team gives it priority over background roster requests',async()=>{
 let release,started;const active=new Promise(r=>{started=r;});const blocked=new Promise(r=>{release=r;});const order=[];
 const s=setup({request:async body=>{if(body.action==='emcee-preload')return {teams:[]};order.push(body.number);if(body.number==='A'){started();await blocked;}return {number:body.number};}});
 const preloading=s.store.preload('e',['A','C']);await active;const foreground=s.store.load('e','B');release();await Promise.all([preloading,foreground]);assert.deepEqual(order,['A','B','C']);
});
test('a season change invalidates saved data and errors do not retry without a button action',async()=>{
 const s=setup();await s.store.load('e','A',{code:'old'});await s.store.load('e','A',{code:'new'});assert.equal(s.calls.length,2);
 let calls=0;const bad=setup({request:async()=>{calls++;throw Error('offline');}});await assert.rejects(bad.store.load('e','B'));await assert.rejects(bad.store.load('e','B'));assert.equal(calls,1);await assert.rejects(bad.store.load('e','B',{refresh:true}));assert.equal(calls,2);
});

test('preload selection includes only roster teams in elimination matches',()=>{
 const teams=['A','B','C','D','E'].map(number=>({number}));
 assert.deepEqual(eliminationStatsTeams(teams,{q:{phase:'qual',red:['E'],blue:['C']},p:{phase:'practice',red:['E']},e:{phase:'r16',num:1,red:['A','B'],blue:['D','unknown']},f:{phase:'final',num:2,red:['A'],blue:['D']}}),['A','B','D']);
 assert.deepEqual(eliminationStatsTeams(teams,{q:{phase:'qual',red:['A']}}),[]);
});
