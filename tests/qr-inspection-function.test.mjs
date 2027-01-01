import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {transform} from 'esbuild';
import {webcrypto} from 'node:crypto';
const event='11111111-1111-4111-8111-111111111111',user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
async function harness(){
 const state={profile:null,auth:true,member:{role:'ref'},matches:[],roster:[{number:'1A',name:'Robot',photo_paths:[`${event}/team/1A/front-existing.jpg`,`${event}/team/1A/elim_d1_front-existing.jpg`,'other-event/team/1A/front-other.jpg']}],commits:[],uploads:[],removed:[],commitError:null};let handler;
 const db={from(table){const filters={};return {select(){return this;},eq(k,v){filters[k]=v;return this;},is(){return this;},async maybeSingle(){if(table==='events')return {data:filters.id===event?{id:event,name:'Demo inspection',format:'tournament'}:null};if(table==='event_members')return {data:state.member};if(table==='qr_inspection_profiles')return {data:state.profile};if(table==='teams')return {data:filters.event_id===event&&filters.number==='1A'?{number:'1A',name:'Robot',photo_paths:[`${event}/team/1A/front-old.jpg`,'other-event/violations/private.jpg']}:null};throw Error('Unexpected table');},async upsert(row){state.profile={id:'profile',...row};return {};},in(){return this;},async order(){return {data:state.roster};},update(){return this;},then(resolve){return Promise.resolve({data:table==='matches'?state.matches:[]}).then(resolve);}};},storage:{from(){return {async upload(path,bytes){state.uploads.push({path,bytes});return {};},async remove(paths){state.removed.push(...paths);return {};},async createSignedUrls(paths){return {data:paths.map(path=>({path,signedUrl:'https://example.test/'+path}))};}};}},async rpc(name,args){state.commits.push({name,args});return {error:state.commitError};}};
 const source=readFileSync(new URL('../supabase/functions/qr-robot-inspection/index.ts',import.meta.url),'utf8').replace(/^import .*?;\r?\n/,'const createClient=globalThis.createClient;\n');
 const {code}=await transform(source,{loader:'ts',format:'iife'});
 vm.runInNewContext(code,{createClient:(_url,key)=>key==='anon'?{auth:{getUser:async()=>state.auth?{data:{user:{id:user}}}:{data:{},error:new Error('Invalid')}}}:db,Deno:{env:{get:k=>k==='SUPABASE_ANON_KEY'?'anon':k==='SUPABASE_SERVICE_ROLE_KEY'?'service':'url'},serve:fn=>{handler=fn;}},Response,Request,TextDecoder,Uint8Array,atob,crypto:webcrypto});
 const request=async(body,authorized=true)=>{const response=await handler(new Request('https://example.test',{method:'POST',headers:{'Content-Type':'application/json',...(authorized?{Authorization:'Bearer test'}:{})},body:JSON.stringify({eventId:event,...body})}));return {status:response.status,body:await response.json()};};
 return {state,request};
}
test('photo-only function requires verified authentication and a real named profile',async()=>{
 const {state,request}=await harness();assert.equal((await request({action:'load'},false)).status,401);state.auth=false;assert.equal((await request({action:'load'})).status,401);state.auth=true;
 const opening=await request({action:'load'});assert.equal(opening.body.profile,null);assert.equal(opening.body.teams,undefined);
 assert.equal((await request({action:'upload',team:'1A'})).status,403);assert.equal((await request({action:'register',profile:{fullName:'Alex'}})).status,400);
 const registered=await request({action:'register',user_id:'attacker',profile:{fullName:'Alex Lee',nickname:'Al',phone:''}});assert.equal(registered.body.teams[0].photoCount,1);assert.equal(registered.body.teams[0].photo_paths,undefined);assert.ok(registered.body.teams[0].frontPhotoUrl.endsWith('/front-existing.jpg'));assert.equal(state.profile.user_id,user);assert.equal(state.profile.full_name,'Alex Lee');assert.equal(state.profile.event_id,event);
 assert.equal((await request({action:'load',eventId:'22222222-2222-4222-8222-222222222222'})).status,404);
});
test('photo-only function filters downloads, validates images, and binds audit to verified uploader',async()=>{
 const {state,request}=await harness();await request({action:'register',profile:{fullName:'Alex Lee'}});
 const photos=await request({action:'team',team:'1A'});assert.equal(photos.body.photos.length,1);assert.ok(photos.body.photos[0].path.startsWith(event+'/team/1A/'));assert.equal((await request({action:'upload',team:'2A'})).status,400);
 const upload={action:'upload',team:'1A',angle:'front',sessionId:null,dataUrl:'data:image/jpeg;base64,'+Buffer.from([255,216,255,0]).toString('base64')};
 assert.equal((await request({...upload,dataUrl:'data:image/jpeg;base64,YmFk'})).status,400);assert.equal((await request({...upload,sessionId:'other-session'})).status,409);
 assert.equal((await request({...upload,user_id:'attacker',path:'other-event/private'})).status,200);assert.equal(state.commits[0].args.p_user,user);assert.equal(state.commits[0].args.p_event,event);assert.equal(state.commits[0].args.p_team,'1A');assert.ok(state.uploads[0].path.startsWith(event+'/team/1A/front-'));
 state.commitError=new Error('Reset happened');assert.equal((await request(upload)).status,400);assert.equal(state.removed.length,1);
});

test('elimination inspection appears only for scheduled elimination matches and uses separate division photo paths',async()=>{
 const {state,request}=await harness();let data=await request({action:'register',profile:{fullName:'Alex Lee'}});assert.equal(data.body.hasEliminations,false);
 state.matches=[{red:['1A'],blue:[],division_id:1}];state.roster[0].photo_paths.push(`${event}/team/1A/elim_d1_front-new.jpg`);
 data=await request({action:'load',stage:'elimination',divisionId:1});assert.equal(data.body.hasEliminations,true);assert.equal(data.body.teams.length,1);assert.equal(data.body.teams[0].photoCount,2);
 const jpeg='data:image/jpeg;base64,'+Buffer.from([255,216,255,0]).toString('base64');await request({action:'upload',team:'1A',sessionId:null,stage:'elimination',divisionId:1,angle:'front',dataUrl:jpeg});assert.ok(state.uploads[0].path.includes('/elim_d1_front-'));assert.equal(state.commits[0].args.p_angle,'elim_d1_front');assert.equal((await request({action:'team',team:'1A',stage:'elimination',divisionId:2})).status,400);
});

test('embedded Robots verifies membership and preserves read-only roles while accepting the existing profile',async()=>{
 const {state,request}=await harness();state.member=null;assert.equal((await request({action:'register',embedded:true,profile:{fullName:'Alex Lee'}})).status,403);
 state.member={role:'admin'};const admin=await request({action:'register',embedded:true,profile:{fullName:'REF-OS',nickname:'REF-OS'}});assert.equal(admin.status,200);assert.equal(admin.body.canUpload,true);assert.equal(state.profile.full_name,'REF-OS');
 state.member={role:'emcee'};const viewer=await request({action:'load',embedded:true});assert.equal(viewer.body.canUpload,false);assert.equal((await request({action:'upload',embedded:true,team:'1A',sessionId:null,angle:'front'})).status,403);
});
