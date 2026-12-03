import test from 'node:test';import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';
import {isFullDeveloper,fixedDeveloperIdentity} from '../src/developerIdentity.js';
import {resolveDeveloperEventAccess} from '../src/developerEventAccess.js';
test('REF-OS has a fixed distinct identity and preserves full access across events',async()=>{
 assert.equal(isFullDeveloper('REF-OS'),true);assert.equal(isFullDeveloper('NJ'),false);assert.equal(isFullDeveloper(false),false);
 assert.equal(fixedDeveloperIdentity('REF-OS').fullName,'REF-OS');assert.equal(fixedDeveloperIdentity(true).fullName,'Maharshi Patel');
 const calls=[];const access=await resolveDeveloperEventAccess('next',null,{hasDeveloperSession:async()=>'REF-OS',openDeveloperEvent:async id=>calls.push(id)});
 assert.equal(access.developer,'REF-OS');assert.deepEqual(calls,['next']);
 assert.equal(await resolveDeveloperEventAccess('next',access,{hasDeveloperSession:()=>assert.fail(),openDeveloperEvent:()=>assert.fail()}),access);
});
test('server-only identity assignment pins names without elevating ordinary membership',async()=>{
 const db=new PGlite();const user='11111111-1111-4111-8111-111111111111';
 try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${user}');create function auth.uid() returns uuid language sql as $$select '${user}'::uuid$$;
 create table events(id uuid primary key,archived_at timestamptz);insert into events values('${user}',null);
 create table event_members(event_id uuid,user_id uuid,name text,role text,developer boolean);insert into event_members values('${user}','${user}','Maharshi','admin',true);`);
 await db.exec(await readFile(new URL('../supabase/refos-service-login.sql',import.meta.url),'utf8'));
 await db.exec('set role authenticated');await assert.rejects(db.query('select set_refos_service_identity($1,true)',[user]),/permission denied/);
 await assert.rejects(db.query('insert into refos_service_identities values($1)',[user]),/permission denied/);await db.exec('reset role');
 await db.query('select set_refos_service_identity($1,true)',[user]);
 assert.equal((await db.query('select name from event_members')).rows[0].name,'REF-OS');
 await db.exec("update event_members set name='Spoofed'");assert.equal((await db.query('select name from event_members')).rows[0].name,'REF-OS');
 assert.equal((await db.query('select get_refos_developer_identity() name')).rows[0].name,'REF-OS');
 await db.exec(`insert into event_members values('${user}','${user}','Maharshi','admin',true)`);
 assert.equal((await db.query("select count(*) n from event_members where name='REF-OS'")).rows[0].n,2);
 await db.query('select set_refos_service_identity($1,false)',[user]);assert.equal((await db.query('select name from event_members limit 1')).rows[0].name,'Maharshi');
 await db.exec(`insert into event_members values('${user}','${user}','Ordinary','ref',false)`);
 await db.query('select set_refos_service_identity($1,true)',[user]);
 assert.equal((await db.query("select developer from event_members where role='ref'")).rows[0].developer,false);
 }finally{await db.close();}
});
