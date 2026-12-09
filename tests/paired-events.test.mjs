import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
test('pair approval, shared referee/inspection access, isolation and immediate revocation',async()=>{
 const db=new PGlite();const [a,b,c]=[1,2,3].map(id),[admin,ref,inspector,judge,developer]=[101,102,103,104,105].map(id);
 try{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create table events(id uuid primary key,name text,archived_at timestamptz,state text default 'NJ');
 create table event_members(event_id uuid,user_id uuid,role text,developer boolean default false,primary key(event_id,user_id));
 create table event_admin_setup_pending(event_id uuid);
 create function has_event_role(p_event uuid,p_roles text[]) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from event_members where event_id=p_event and user_id=auth.uid() and role=any(p_roles))$$;
 create function refos_is_developer(uuid) returns boolean language sql stable security definer as $$select exists(select 1 from event_members where user_id=$1 and developer)$$;
 create function refos_test_event_allowed(uuid) returns boolean language sql as $$select true$$;
 create function refos_developer_scope() returns text language sql as $$select coalesce(current_setting('test.scope',true),'')$$;
 create function refos_nj_event(uuid) returns boolean language sql security definer as $$select state='NJ' from events where id=$1$$;
 create function is_refos_event_developer(uuid) returns boolean language sql security definer as $$select exists(select 1 from event_members where event_id=$1 and user_id=auth.uid() and developer)$$;
 create function claim_event_access(uuid,text) returns text language plpgsql security definer as $$begin
 if $2 not in('ADMIN','REF') then raise exception 'Invalid event credential';end if;
 insert into event_members(event_id,user_id,role) values($1,auth.uid(),case when $2='ADMIN' then 'admin' else 'ref' end) on conflict(event_id,user_id) do update set role=excluded.role;return 'ok';end;$$;
 grant usage on schema auth to authenticated;grant select on events,event_members to authenticated;
 insert into events(id,name) values('${a}','High School'),('${b}','Middle School'),('${c}','Other Event');
 insert into auth.users values('${admin}'),('${ref}'),('${inspector}'),('${judge}'),('${developer}');
 insert into event_members(event_id,user_id,role,developer) values('${a}','${admin}','admin',false),('${c}','${admin}','admin',false),('${a}','${ref}','ref',false),('${a}','${inspector}','inspection',false),('${a}','${judge}','judge',false),('${c}','${developer}','admin',true);
 create table test_records(event_id uuid,notes text);alter table test_records enable row level security;grant select,insert on test_records to authenticated;
 create policy staff_records on test_records for all using(has_event_role(event_id,array['ref','inspection','admin'])) with check(has_event_role(event_id,array['ref','inspection','admin']));
 insert into test_records values('${a}','HS note'),('${b}','MS note'),('${c}','Unrelated note');`);
 const migration=await readFile(new URL('../supabase/paired-referee-events.sql',import.meta.url),'utf8');await db.exec(migration);
 const login=async user=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user]);await db.exec('set role authenticated');};
 const role=async event=>(await db.query('select paired_referee_event_role($1) as role',[event])).rows[0].role;
 await login(ref);await assert.rejects(db.query('select set_paired_referee_event($1,$2,$3)',[a,b,'ADMIN']),/admin or developer/);
 await login(admin);await assert.rejects(db.query('select set_paired_referee_event($1,$2)',[a,b]),/other event admin code/);
 await assert.rejects(db.query('select set_paired_referee_event($1,$2,$3)',[a,b,'REF']),/admin code/);
 assert.equal((await db.query('select count(*)::int as n from event_members where event_id=$1',[b])).rows[0].n,0);
 await db.query('select set_paired_referee_event($1,$2,$3)',[a,b,'ADMIN']);
 await assert.rejects(db.query('select set_paired_referee_event($1,$2,$3)',[c,b,'ADMIN']),/already paired/);
 await login(ref);assert.equal(await role(b),'ref');assert.equal(await role(c),null);
 assert.equal((await db.query('select * from list_paired_referee_events($1)',[a])).rows.length,2);
 assert.equal((await db.query('select count(*)::int as n from event_members where event_id=$1 and user_id=$2',[b,ref])).rows[0].n,0);
 assert.deepEqual((await db.query('select notes from test_records order by notes')).rows.map(r=>r.notes),['HS note','MS note']);
 await db.query('insert into test_records values($1,$2)',[b,'MS inspection saved']);
 await assert.rejects(db.query('insert into test_records values($1,$2)',[c,'Wrong event']),/row-level security/);
 assert.equal((await db.query("select has_event_role($1,array['admin','judge']) as allowed",[b])).rows[0].allowed,false);
 await login(inspector);assert.equal(await role(b),'inspection');
 await login(judge);assert.equal(await role(b),null);
 await db.exec('reset role');await db.query('update events set archived_at=now() where id=$1',[a]);await login(ref);assert.equal(await role(b),null);
 await db.exec('reset role');await db.query('update events set archived_at=null where id=$1',[a]);await login(admin);await db.query('select set_paired_referee_event($1)',[a]);
 await login(ref);assert.equal(await role(b),null);assert.equal((await db.query('select notes from test_records')).rows.length,1);
 await login(developer);await db.query('select set_paired_referee_event($1,$2)',[a,b]);
 await db.exec('reset role');await db.query('delete from event_members where event_id=$1 and user_id=$2',[a,ref]);await login(ref);assert.equal(await role(b),null);
 await db.exec('reset role');await db.exec(migration); // Re-running must preserve the original direct-access helper.
 await login(inspector);assert.equal(await role(b),'inspection');
 }finally{await db.close();}
});
