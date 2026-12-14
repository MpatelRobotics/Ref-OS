import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
const event='11111111-1111-4111-8111-111111111111',alice='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',bob='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
test('skills queue enforces admin setup, optional assignments, atomic dispatch and event permissions',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create schema auth;create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;create table events(id uuid primary key);insert into events values('${event}');create function has_event_role(uuid,text[]) returns boolean language sql as $$select $1='${event}'::uuid and coalesce(current_setting('test.role',true),'ref')=any($2)$$;`);
 await db.exec(`create table event_members(event_id uuid,user_id uuid,name text,role text);insert into event_members values('${event}','${alice}','Alice','ref'),('${event}','${bob}','Bob','ref');`);
 const sql=readFileSync(new URL('../supabase/skills-queue.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);const callsSql=readFileSync(new URL('../supabase/skills-queue-calls.sql',import.meta.url),'utf8');await db.exec(callsSql);await db.exec(callsSql);
 const who=async(uid,role='ref')=>db.exec(`set test.uid='${uid}';set test.role='${role}';`);
 const snap=async()=> (await db.query('select skills_queue_snapshot($1) as value',[event])).rows[0].value;
 const act=(field,action,version=null,team='')=>db.query('select skills_queue_action($1,$2,$3,$4,$5,$6)',[event,field,action,'Staff',team,version]);
 const configure=(field,ref=null,version=null)=>db.query('select skills_queue_configure($1,$2,$3,$4,$5)',[event,field,'Admin',ref,version]);
 await who(alice);await assert.rejects(configure('Skills 1'),/Admin access/);await who(bob,'admin');await configure('Skills 1',alice);await assert.rejects(configure('skills 1'),/already exists/);
 let f=(await snap()).fields[0];await who(alice);await act('Skills 1','available',f.version);f=(await snap()).fields[0];assert.equal(f.status,'available');
 await who(bob);await act('Skills 1','not_sent',f.version);await assert.rejects(act('Skills 1','sent',f.version,'123A'),/field changed/);f=(await snap()).fields[0];await act('Skills 1','sent',f.version);f=(await snap()).fields[0];assert.equal(f.status,'busy');assert.equal(f.team,'');assert.equal((await snap()).activity[0].action,'sent');assert.equal((await snap()).lastCall.field_name,'Skills 1');assert.equal((await snap()).recentCalls.length,1);assert.equal('submitted_by' in (await snap()).lastCall,false);await assert.rejects(act('Skills 1','sent',f.version,'456B'),/no longer available/);
 for(let i=0;i<35;i++){await db.query("insert into skills_queue_activity(event_id,field_name,action,submitted_by) values($1,'Skills 1','busy','Staff')",[event]);}assert.equal((await snap()).activity.length,30);assert.equal((await snap()).lastCall.field_name,'Skills 1');await act('Skills 1','available',f.version);f=(await snap()).fields[0];assert.equal(f.team,'');await db.exec("update skills_queue_fields set heartbeat=now()-interval '2 minutes'");await act('Skills 1','sent',f.version,'456B');f=(await snap()).fields[0];assert.equal(f.status,'busy');
 await who(bob,'admin');await configure('Skills 1',null,f.version);f=(await snap()).fields[0];assert.equal(f.assigned_referee,'');await assert.rejects(configure('Wrong ref','cccccccc-cccc-4ccc-8ccc-cccccccccccc'),/signed-in referee/);
 await who(alice);await assert.rejects(act('Skills 1','remove',f.version),/Admin access/);await who(bob,'admin');await assert.rejects(act('Skills 1','remove',f.version-1),/field changed/);await act('Skills 1','remove',f.version);let removed=await snap();assert.equal(removed.fields.length,0);assert.equal(removed.activity[0].action,'remove');assert.ok(removed.activity.length>1);
 await configure('Skills 2');f=(await snap()).fields[0];await who(alice);await act('Skills 2','available',f.version);f=(await snap()).fields[0];await assert.rejects(act('Skills 2','auto_sent',f.version),/15-second call interval/);assert.equal((await snap()).fields[0].status,'available');await db.exec("update skills_queue_activity set created_at=now()-interval '16 seconds' where action='sent'");await act('Skills 2','auto_sent',f.version);assert.equal((await snap()).fields[0].status,'busy');assert.equal((await snap()).lastCall.field_name,'Skills 2');
 await who(bob,'judge');await assert.rejects(snap(),/access required/);await assert.rejects(act('Skills 2','claim'),/access required/);
 await who(bob);await assert.rejects(db.query('select skills_queue_snapshot($1)',['22222222-2222-4222-8222-222222222222']),/access required/);
 await db.exec('set role authenticated');await assert.rejects(db.query('select * from skills_queue_fields'),/permission denied/);
 }finally{await db.close();}
});
