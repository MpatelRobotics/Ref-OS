import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const event='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',admin='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',id='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
test('QR photo commits enforce event, profile, storage, generation and immutable uploader attribution',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;grant usage on schema auth to authenticated,service_role;create table auth.users(id uuid primary key);insert into auth.users values('${user}'),('${admin}');create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;create function has_event_role(uuid,text[]) returns boolean language sql as $$select $1='${event}'::uuid and auth.uid()='${admin}'::uuid$$;create table events(id uuid primary key,event_format text,archived_at timestamptz);insert into events values('${event}','tournament',null),('${other}','tournament',null);create table teams(event_id uuid,number text,photo_paths text[] default '{}');insert into teams values('${event}','1A','{}'),('${other}','2A','{}');create table league_sessions(id uuid,event_id uuid,status text);create table event_settings(event_id uuid,key text,value jsonb);insert into event_settings values('${event}','robot_photo_generation','{"version":"0"}');create schema storage;create table storage.objects(bucket_id text,name text);`);
 const sql=readFileSync(new URL('../supabase/qr-robot-inspection.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
 await db.query('insert into qr_inspection_profiles(event_id,user_id,full_name,nickname) values($1,$2,$3,$4)',[event,user,'Alex Lee','Alex']);
 const path=`${event}/team/1A/front-${id}.jpg`;await db.query('insert into storage.objects values($1,$2)',['robot-photos',path]);
 const args=[id,event,'1A',user,null,'front',path,'0'];const commit=values=>db.query('select commit_qr_inspection_photo($1,$2,$3,$4,$5,$6,$7,$8)',values);
 await db.exec(`set test.uid='${user}';set role authenticated`);await assert.rejects(commit(args),/permission denied/);await assert.rejects(db.query('select * from qr_inspection_profiles'),/permission denied/);assert.deepEqual((await db.query('select * from qr_inspection_uploads')).rows,[]);
 await db.exec('reset role;set role service_role');await assert.rejects(commit(args.map((v,i)=>i===3?admin:v)),/profile/);await assert.rejects(commit(args.map((v,i)=>i===1?other:v)),/profile/);await assert.rejects(commit(args.map((v,i)=>i===6?`${other}/team/2A/front-${id}.jpg`:v)),/Invalid photo path/);await assert.rejects(commit(args.map((v,i)=>i===7?'old':v)),/reset/);
 await commit(args);await commit(args);
 await db.exec('reset role');let audit=(await db.query('select * from qr_inspection_uploads')).rows;assert.equal(audit.length,1);assert.equal(audit[0].full_name,'Alex Lee');assert.equal(audit[0].nickname,'Alex');assert.equal(audit[0].event_id,event);assert.deepEqual((await db.query('select photo_paths from teams where event_id=$1',[event])).rows[0].photo_paths,[path]);assert.deepEqual((await db.query('select photo_paths from teams where event_id=$1',[other])).rows[0].photo_paths,[]);
 await db.exec("update qr_inspection_profiles set full_name='Alex Renamed'");assert.equal((await db.query('select full_name from qr_inspection_uploads')).rows[0].full_name,'Alex Lee');
 await db.exec(`set test.uid='${admin}';set role authenticated`);assert.equal((await db.query('select * from qr_inspection_uploads')).rows.length,1);await assert.rejects(db.query("delete from qr_inspection_uploads"),/permission denied/);
 await db.exec('reset role');await db.exec("update qr_inspection_profiles set closed_at=now()");await db.exec('set role service_role');await assert.rejects(commit(args),/profile/);
 await db.exec('reset role');await db.exec("update qr_inspection_profiles set closed_at=null;update events set archived_at=now()");await db.exec('set role service_role');await assert.rejects(commit(args),/unavailable/);
 }finally{await db.close();}
});
