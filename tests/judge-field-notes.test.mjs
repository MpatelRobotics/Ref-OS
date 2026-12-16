import test from 'node:test';import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';
const event='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',user='33333333-3333-4333-8333-333333333333',id='44444444-4444-4444-8444-444444444444';
test('referees submit match, non-match and skills notes; only judging leadership can read',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${user}');
 create function auth.uid() returns uuid language sql as $$select '${user}'::uuid$$;
 create function public.has_event_role(e uuid,roles text[]) returns boolean language sql as $$select e='${event}'::uuid and (current_setting('test.role',true)=any(roles) or current_setting('test.role',true)='developer')$$;
 create table events(id uuid primary key,archived_at timestamptz);insert into events(id) values('${event}'),('${other}');
 create table league_sessions(id uuid primary key,event_id uuid);insert into league_sessions values('${other}','${other}');
 create table teams(event_id uuid,number text);insert into teams values('${event}','123A');`);
 await db.exec(await readFile(new URL('../supabase/judge-field-notes.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../supabase/judge-field-note-form.sql',import.meta.url),'utf8'));
 await db.exec("set role authenticated;set test.role='ref'");
 const submit=async({recordId=id,scope=event,team='123a',note='Helpful observation',match='Q12',session=null,context='match',sentiment='positive'}={})=>db.query('select submit_judge_field_note($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[recordId,scope,team,'Ref A',sentiment,note,match,session,1,context]);
 await submit();await submit();
 const details={teamName:'Demo Team',organizationName:'Demo School',volunteerPosition:'Referee',signerName:'Alex Leader',signerRole:'Head Referee',signedDate:'2026-12-16',signedTime:'14:30'};
 const submitForm=form=>db.query('select submit_judge_field_note_form($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',[id,event,'123A','Ref A','positive','Helpful observation',JSON.stringify(form),'Q12',null,1,'match']);
 await assert.rejects(submitForm({}),/Complete/);await submitForm(details);await submitForm(details);
 await assert.rejects(submitForm({...details,organizationName:'Different'}),/different form details/);
 await assert.rejects(submitForm({...details,signedTime:'99:99'}),/valid sign-off/);

 assert.equal((await db.query('select * from judge_field_notes')).rows.length,0);
 await assert.rejects(db.query("insert into judge_field_notes(id,event_id,team,submitted_by,sentiment,note) values($1,$2,'123A','Spoof','positive','Forbidden')",[other,event]),/permission denied/);
 await assert.rejects(submit({note:'Changed'}),/different details/);
 await assert.rejects(submit({team:'UNKNOWN'}),/Team/);await assert.rejects(submit({note:' '}),/Complete/);
 await assert.rejects(submit({session:other}),/another event/);await assert.rejects(submit({scope:other}),/access required/);
 await submit({recordId:other,context:'non_match',match:'Q99'});
 await submit({recordId:user,context:'skills',match:'Driver Skills run 2',sentiment:'negative'});
 await db.exec("set test.role='judge'");const rows=(await db.query('select * from judge_field_notes order by context_type')).rows;
 assert.equal(rows.length,3);assert.equal(rows.find(row=>row.id===id).form_details.organizationName,'Demo School');assert.equal(rows.find(row=>row.context_type==='non_match').match_ref,null);
 assert.equal(rows.find(row=>row.context_type==='skills').match_ref,'Driver Skills run 2');assert.equal(rows[0].team,'123A');assert.equal(rows[0].created_by,user);
 for(const role of ['admin','developer']){await db.exec(`set test.role='${role}'`);assert.equal((await db.query('select * from judge_field_notes')).rows.length,3);}
 for(const role of ['ref','emcee','inspection']){await db.exec(`set test.role='${role}'`);assert.equal((await db.query('select * from judge_field_notes')).rows.length,0);if(role!=='ref')await assert.rejects(submit(),/access required/);}
 await db.exec("set test.role='ref'");
 await db.query('select submit_judge_field_note_form($1,$2,$3,$4,$5,$6,$7)', ['55555555-5555-4555-8555-555555555555',event,'123A','Volunteer','positive','No sign-off needed',JSON.stringify({teamName:'Demo Team',organizationName:'',volunteerPosition:'Referee'})]);
 await db.exec("set test.role='judge'");
 assert.equal((await db.query("select form_details->>'signerName' as signer from judge_field_notes where note='No sign-off needed'")).rows[0].signer,'');
 await db.exec("set role anon");await assert.rejects(submit(),/permission denied/);
 }finally{await db.close();}
});
