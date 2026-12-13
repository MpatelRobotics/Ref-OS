import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
const event='11111111-1111-4111-8111-111111111111',alice='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',bob='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
test('skills queue enforces ownership, races, connection freshness and event permissions',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create schema auth;create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;create table events(id uuid primary key);insert into events values('${event}');create function has_event_role(uuid,text[]) returns boolean language sql as $$select $1='${event}'::uuid and coalesce(current_setting('test.role',true),'ref')=any($2)$$;`);
 const sql=readFileSync(new URL('../supabase/skills-queue.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
 const who=async(uid,role='ref')=>db.exec(`set test.uid='${uid}';set test.role='${role}';`);
 const snap=async()=> (await db.query('select skills_queue_snapshot($1) as value',[event])).rows[0].value;
 const act=(field,action,version=null,team='')=>db.query('select skills_queue_action($1,$2,$3,$4,$5,$6)',[event,field,action,'Staff',team,version]);
 await who(alice);await act('Skills 1','claim');let f=(await snap()).fields[0];assert.equal(f.mine,true);assert.equal(f.status,'busy');await act('Skills 1','available',f.version);
 await who(bob);await assert.rejects(act('Skills 1','claim'),/Another referee/);f=(await snap()).fields[0];assert.equal(f.mine,false);
 await assert.rejects(act('Skills 1','sent',f.version,''),/team number/);await act('Skills 1','not_sent',f.version);await assert.rejects(act('Skills 1','sent',f.version,'123A'),/field changed/);
 f=(await snap()).fields[0];await act('Skills 1','sent',f.version,'123A');await assert.rejects(act('Skills 1','sent',f.version,'456B'),/field changed/);f=(await snap()).fields[0];assert.equal(f.team,'123A');assert.equal(f.status,'sent');await assert.rejects(act('Skills 1','available',f.version),/assigned referee/);
 await who(alice);await act('Skills 1','busy',f.version);f=(await snap()).fields[0];await act('Skills 1','available',f.version);await db.exec("update skills_queue_fields set heartbeat=now()-interval '2 minutes'");f=(await snap()).fields[0];await assert.rejects(act('Skills 1','sent',f.version,'789C'),/no longer available/);
 await who(bob,'admin');await act('Skills 1','release',f.version);f=(await snap()).fields[0];assert.equal(f.status,'closed');assert.equal(f.referee,'');
 await who(bob,'judge');await assert.rejects(snap(),/access required/);await assert.rejects(act('Skills 2','claim'),/access required/);
 await who(bob);await assert.rejects(db.query('select skills_queue_snapshot($1)',['22222222-2222-4222-8222-222222222222']),/access required/);
 await db.exec('set role authenticated');await assert.rejects(db.query('select * from skills_queue_fields'),/permission denied/);
 }finally{await db.close();}
});
