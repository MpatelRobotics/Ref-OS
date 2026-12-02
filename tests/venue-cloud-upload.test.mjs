import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {uploadVenueSnapshot,venueUploadRecords} from '../src/sync/venueCloudUpload.js';
const event='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',id='33333333-3333-4333-8333-333333333333';
test('cloud reconciliation enforces admin, event isolation, retries, edits and deletions',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon;create role authenticated;create schema auth;
 create function auth.uid() returns uuid language sql as $$select '${id}'::uuid$$;
 create function has_event_role(uuid,text[]) returns boolean language sql as $$select current_setting('test.admin',true)='yes'$$;
 create table events(id uuid primary key,archived_at timestamptz);insert into events(id) values('${event}'),('${other}');
 create table league_sessions(id uuid,event_id uuid);
 create table violations(id uuid primary key,event_id uuid,team text,type text,code text,rule_desc text,notes text,match_info jsonb,logged_by text,logged_by_user uuid,photo_paths text[],created_at timestamptz,session_id uuid);
 create table field_log(id uuid primary key,event_id uuid,kind text,field text,match_ref text,match_id text,alliance text,team text,teams text[],note text,logged_by text,created_at timestamptz,session_id uuid);
 create table ref_roster(event_id uuid,name text,role text,last_seen timestamptz,primary key(event_id,name));`);
 await db.exec(await readFile(new URL('../supabase/venue-cloud-upload.sql',import.meta.url),'utf8'));
 const row={kind:'violation',recordId:id,deleted:false,data:{team:'123A',type:'minor',notes:'venue',created_at:'2026-12-02T12:00:00Z'}};
 const rpc=async(record=row,e=event,paths=null,preview=false)=>(await db.query('select upload_venue_record($1,$2,$3,$4) result',[e,record,paths,preview])).rows[0].result;
 await assert.rejects(rpc(),/admin/);await db.exec("set test.admin='yes'");
 assert.equal((await rpc(row,event,null,true)).status,'ready');
 assert.equal((await db.query('select * from violations')).rows.length,0);
 assert.equal((await rpc()).status,'uploaded');assert.equal((await rpc()).status,'unchanged');
 row.data.notes='venue edited';assert.equal((await rpc()).status,'uploaded');
 await assert.rejects(rpc(row,other),/another event/);
 await db.exec(`update violations set notes='cloud edit'`);
 row.data.notes='later venue edit';assert.equal((await rpc()).status,'conflict');
 assert.equal((await db.query('select notes from violations')).rows[0].notes,'cloud edit');
 row.deleted=true;assert.equal((await rpc()).status,'conflict');
 await db.exec(`update violations set notes='venue edited'`);
 assert.equal((await rpc()).status,'uploaded');assert.equal((await rpc()).status,'unchanged');
 assert.equal((await db.query('select * from violations')).rows.length,0);
 const field={kind:'field_log',recordId:id,deleted:false,data:{kind:'other',note:'venue field',created_at:'2026-12-02T12:00:00Z'}};
 assert.equal((await rpc(field)).status,'uploaded');assert.equal((await rpc(field)).status,'unchanged');
 field.data.session_id=other;await assert.rejects(rpc(field),/Session/);delete field.data.session_id;
 field.data.kind='role_code_update';await assert.rejects(rpc(field),/Access/);
 const roster={kind:'roster',recordId:'ref-a',deleted:false,data:{name:'Ref A',role:'ref'}};
 assert.equal((await rpc(roster)).status,'uploaded');roster.data.last_seen='2026-12-02T12:00:00Z';assert.equal((await rpc(roster)).status,'uploaded');
 const photo={...row,deleted:false,recordId:other,data:{...row.data,venue_photos:['data:image/jpeg;base64,AA==']}};
 await assert.rejects(rpc(photo),/photos/);
 await assert.rejects(rpc(photo,event,['other-event/photo.jpg']),/photo path/);
 assert.equal((await rpc(photo,event,[`${event}/${other}/venue-one.jpg`])).status,'uploaded');
 }finally{await db.close();}
});

test('upload checks event and pending work; retries skip photo upload; partial errors stay visible',async()=>{
 const data={eventId:event,format:'refos-venue-export',formatVersion:1,violations:[{id,data:{venue_photos:['data:image/jpeg;base64,AA==']}}]};
 assert.throws(()=>venueUploadRecords(data,other),/event/);
 assert.throws(()=>venueUploadRecords({...data,thisDevice:{pendingChanges:[{}]}},event),/pending/);
 const calls=[];
 const rpc=async(name,args)=>{calls.push(args);return{data:{status:args.p_preview?'ready':'uploaded'}};};
 const report=await uploadVenueSnapshot({eventId:event,data,rpc,uploadPhoto:async()=>'/photo'});
 assert.equal(report.uploaded,1);assert.deepEqual(calls[1].p_photo_paths,['/photo']);
 const repeat=await uploadVenueSnapshot({eventId:event,data,rpc:async()=>({data:{status:'unchanged'}}),uploadPhoto:()=>{throw Error('must not reupload');}});
 assert.equal(repeat.unchanged,1);
 const failed=await uploadVenueSnapshot({eventId:event,data,rpc:async()=>({error:Error('network down')}),uploadPhoto:()=>{}});
 assert.equal(failed.issues.length,1);assert.equal(failed.uploaded,0);
});
