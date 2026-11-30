import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('NJ developer is event-scoped, cannot escalate flags, and has no global developer membership',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
 create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
 create table events(id uuid primary key,country text,state text);create table event_members(event_id uuid,user_id uuid,role text,name text,developer boolean default false,primary key(event_id,user_id));
 create function list_refos_event_directory_locations() returns table(event_id uuid,location text,state text,country text) language sql as $$select id,''::text,state,country from events$$;
 create function refos_is_developer(p_user uuid) returns boolean language sql as $$select exists(select 1 from event_members where user_id=p_user and developer)$$;
 create function claim_developer_event_access(p_event uuid,p_user uuid) returns void language plpgsql as $$begin insert into event_members(event_id,user_id,role,name,developer) values(p_event,p_user,'admin','Full',true) on conflict(event_id,user_id) do update set developer=true; end;$$;
 create function has_event_role(p_event uuid,p_roles text[]) returns boolean language sql as $$select exists(select 1 from event_members m where m.event_id=p_event and m.user_id=auth.uid() and (m.developer or m.role=any(p_roles)))$$;
 create function guard_pending_admin_membership() returns trigger language plpgsql as $$begin if coalesce(new.developer,false) then return new;end if;return new;end;$$;
 create function guard_refos_signature_event() returns trigger language plpgsql as $$begin if public.refos_is_developer(auth.uid()) then return new;end if;return new;end;$$;
 create table field_log(id uuid,event_id uuid); create table feedback_attachments(feedback_id uuid,path text,created_by uuid);`);
 await db.exec(await readFile(new URL('../supabase/nj-developer-access.sql',import.meta.url),'utf8'));
 const nj='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',user='33333333-3333-4333-8333-333333333333';
 await db.query("insert into auth.users values($1)",[user]);
 await db.query("insert into events values($1,'US','New Jersey'),($2,'US','Kentucky')",[nj,other]);
 await db.exec(`set test.actor='${user}'`);
 await assert.rejects(db.query('select claim_nj_developer_access($1,$2)',[other,user]),/New Jersey/);
 await db.query('select claim_nj_developer_access($1,$2)',[nj,user]);
 const member=(await db.query('select * from event_members')).rows[0];
 assert.equal(member.developer,false);assert.equal(member.nj_developer,true);assert.equal(member.name,'');
 assert.equal((await db.query('select refos_is_developer($1) as ok',[user])).rows[0].ok,false);
 await assert.rejects(db.query('select open_developer_event($1)',[other]),/New Jersey/);
 await assert.rejects(db.query("insert into event_members(event_id,user_id,role) values($1,$2,'admin')",[other,user]),/restricted/);
 await db.exec('update event_members set nj_developer=false');
 await db.exec('update event_members set nj_developer=true');
 assert.equal((await db.query('select nj_developer from event_members')).rows[0].nj_developer,false);
 await db.query('select claim_developer_event_access($1,$2)',[other,user]);
 assert.equal((await db.query('select refos_developer_scope() as scope')).rows[0].scope,'');
 assert.equal((await db.query('select refos_is_developer($1) as ok',[user])).rows[0].ok,true);
 }finally{await db.close();}
});
