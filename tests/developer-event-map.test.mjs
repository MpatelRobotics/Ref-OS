import test from 'node:test';
import assert from 'node:assert/strict';
import {mapVenue,developerEventMap} from '../supabase/functions/vex-event-lookup/event-map.js';
import {mapEventStatus,validMapLocation,groupMapLocations,projectGlobe} from '../src/developerEventMap.js';
const code='RE-V5RC-26-12345';
test('map backend rejects nondevelopers before contacting VEX',async()=>{
 for(const response of [{data:false},{data:null,error:Error('denied')}]){const result=await developerEventMap({codes:[code]},{rpc:async()=>response},'token',()=>assert.fail('must not call provider'));assert.equal(result.status,403);}
});
test('map looks up only requested codes in a bounded metadata batch, never rosters',async()=>{
 let calls=0;const result=await developerEventMap({codes:[code,code]},{rpc:async name=>{assert.equal(name,'refos_is_developer');return {data:true};}},'server-secret',async(url,options)=>{
  calls++;assert.equal(url.pathname,'/api/v2/events');assert.deepEqual(url.searchParams.getAll('sku[]'),[code]);assert.equal(options.headers.Authorization,'Bearer server-secret');
  return {ok:true,json:async()=>({data:[{sku:code,location:{venue:'Demo venue',coordinates:{lat:40,lon:-74}}},{sku:'RE-V5RC-26-99999',location:{latitude:1,longitude:1}}]})};
 });assert.equal(calls,1);assert.equal(result.body.locations.length,1);assert.equal(result.body.locations[0].latitude,40);assert.equal(JSON.stringify(result).includes('server-secret'),false);
});
test('invalid, missing and ambiguous map coordinates never become guessed pins',()=>{
 for(const location of [{},{latitude:'',longitude:''},{latitude:null,longitude:1},{latitude:0,longitude:0},{latitude:91,longitude:10}])assert.equal(validMapLocation(mapVenue({sku:code,location})),false);
 assert.equal(validMapLocation(mapVenue({sku:code,location:{coordinates:{latitude:'0',longitude:'12'}}})),true);
});
test('event dates, archive filters and shared-venue groups retain every event',()=>{
 assert.equal(mapEventStatus({eventStart:'2026-12-21',eventEnd:'2026-12-22'},'2026-12-21'),'today');
 assert.equal(mapEventStatus({eventStart:'2026-12-22'},'2026-12-21'),'upcoming');assert.equal(mapEventStatus({eventStart:'2026-12-20'},'2026-12-21'),'past');assert.equal(mapEventStatus({},'2026-12-21'),'unknown');assert.equal(mapEventStatus({archivedAt:'now'}),'archived');
 const groups=groupMapLocations([{id:'a',vexEventCode:code},{id:'b',vexEventCode:code},{id:'c'}],{[code]:{latitude:40,longitude:-74}});assert.equal(groups.length,1);assert.equal(groups[0].events.length,2);
});
test('orthographic globe keeps near-side centers and hides far-side markers',()=>{
 const center=projectGlobe(40,-74,40,-74);assert.ok(Math.abs(center.x)<1e-10&&Math.abs(center.y)<1e-10&&center.z>.999);
 assert.ok(projectGlobe(-40,106,40,-74).z<0);
});
test('map API rejects oversized batches and handles absent API configuration',async()=>{
 const client={rpc:async()=>({data:true})};assert.equal((await developerEventMap({codes:Array(16).fill(code)},client,'x')).status,400);assert.equal((await developerEventMap({codes:['invalid']},client,'x')).status,400);assert.equal((await developerEventMap({codes:[code]},client,'')).status,503);
});
