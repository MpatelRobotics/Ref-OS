import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {PGlite} from '@electric-sql/pglite';
import {resolveDeveloperEventAccess} from '../src/developerEventAccess.js';
test('GLOBAL stays admin even if an older developer session exists',async()=>{
 const access={role:'admin',developer:false,globalAdmin:true};
 assert.equal(await resolveDeveloperEventAccess('event',access,{hasDeveloperSession:()=>assert.fail('Do not promote GLOBAL'),openDeveloperEvent:()=>assert.fail()}),access);
});
test('GLOBAL claim is server-only, pins its name and never grants Developer',async()=>{
 const db=new PGlite();const event='11111111-1111-4111-8111-111111111111',user='22222222-2222-4222-8222-222222222222';
 try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create table events(id uuid primary key,archived_at timestamptz);insert into events values('${event}',null);create table event_members(event_id uuid,user_id uuid,role text,name text,developer boolean default false,nj_developer boolean default false,primary key(event_id,user_id));create table nj_developer_sessions(user_id uuid);create function clear_nj_developer_scope(uuid) returns void language sql as $$select$$;`);
 await db.exec(await readFile(new URL('../supabase/global-admin-login.sql',import.meta.url),'utf8'));
 await db.exec('set role authenticated');await assert.rejects(db.query('select claim_global_admin_access($1,$2)',[event,user]),/permission denied/);await db.exec('reset role');
 await db.query('select claim_global_admin_access($1,$2)',[event,user]);let row=(await db.query('select * from event_members')).rows[0];
 assert.equal(row.role,'admin');assert.equal(row.developer,false);assert.equal(row.nj_developer,false);assert.equal(row.global_admin,true);assert.equal(row.name,'GLOBAL');
 await db.exec("update event_members set name='Wrong name'");assert.equal((await db.query('select name from event_members')).rows[0].name,'GLOBAL');
 await db.exec("update event_members set role='ref'");assert.equal((await db.query('select global_admin from event_members')).rows[0].global_admin,false);
 await db.exec("update event_members set role='admin',global_admin=true");assert.equal((await db.query('select global_admin from event_members')).rows[0].global_admin,false);
 await db.exec(`update events set archived_at=now()`);await assert.rejects(db.query('select claim_global_admin_access($1,$2)',[event,user]),/archived/);
 }finally{await db.close();}
});
