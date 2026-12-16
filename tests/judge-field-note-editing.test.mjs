import test from 'node:test';import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';
import {judgeNoteDraftKey,readJudgeNoteDraft,saveJudgeNoteDraft,clearJudgeNoteDraft} from '../src/judgeFieldNoteDrafts.js';
test('private drafts are scoped to author/event/session/match and recover after reopening',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const key=judgeNoteDraftKey({userId:'one',eventId:'event',matchRef:'Q1'}),draft={team:'123A',note:'Draft text',details:{}};saveJudgeNoteDraft(key,draft,storage);assert.equal(readJudgeNoteDraft(key,storage).note,'Draft text');
 for(const scope of [{userId:'two',eventId:'event',matchRef:'Q1'},{userId:'one',eventId:'other',matchRef:'Q1'},{userId:'one',eventId:'event',matchRef:'Q2'}])assert.equal(readJudgeNoteDraft(judgeNoteDraftKey(scope),storage),null);
 clearJudgeNoteDraft(key,storage);assert.equal(readJudgeNoteDraft(key,storage),null);
});
test('authors edit only their notes with immutable history, safe retries and revision checks',async()=>{
 const db=new PGlite();const e='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',one='33333333-3333-4333-8333-333333333333',two='44444444-4444-4444-8444-444444444444',note='55555555-5555-4555-8555-555555555555',second='66666666-6666-4666-8666-666666666666',editId='77777777-7777-4777-8777-777777777777';
 try{
 await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${one}'),('${two}');create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;create function public.has_event_role(e uuid,roles text[]) returns boolean language sql as $$select e='${e}'::uuid and current_setting('test.role',true)=any(roles)$$;create table events(id uuid primary key,archived_at timestamptz);insert into events values('${e}',null),('${other}',null);create table league_sessions(id uuid primary key,event_id uuid);create table teams(event_id uuid,number text);insert into teams values('${e}','123A');`);
 for(const file of ['judge-field-notes.sql','judge-field-note-form.sql','judge-field-note-editing.sql'])await db.exec(await readFile(new URL('../supabase/'+file,import.meta.url),'utf8'));
 await db.exec(`set role authenticated;set test.uid='${one}';set test.role='ref'`);
 const submit=(id)=>db.query('select submit_judge_field_note($1,$2,$3,$4,$5,$6)',[id,e,'123A','Volunteer','positive','Original note']);await submit(note);
 await db.exec(`set test.uid='${two}'`);await submit(second);await db.exec(`set test.uid='${one}'`);
 assert.deepEqual((await db.query('select id from judge_field_notes')).rows.map(r=>r.id),[note]);
 const form={volunteerPosition:'Referee'};
 const edit=({id=note,event=e,revision=1,request=editId,text='Corrected note'}={})=>db.query('select edit_judge_field_note($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',[id,event,revision,request,'123A','Volunteer','negative',text,JSON.stringify(form),'Q2','match']);
 await assert.rejects(edit({id:second}),/only your own/);await assert.rejects(edit({event:other}),/access required/);
 await edit();await edit();assert.equal((await db.query('select revision,note from judge_field_notes where id=$1',[note])).rows[0].revision,2);
 let history=(await db.query('select * from judge_field_note_edits')).rows;assert.equal(history.length,1);assert.equal(history[0].before_note.note,'Original note');assert.equal(history[0].after_note.note,'Corrected note');
 await assert.rejects(edit({request:second,text:'Stale edit'}),/changed after/);await assert.rejects(edit({text:'Different retry'}),/different changes/);
 await assert.rejects(db.query("update judge_field_notes set note='Bypass'"),/permission denied/);await assert.rejects(db.query('delete from judge_field_note_edits'),/permission denied/);
 await db.exec(`set test.uid='${two}'`);assert.equal((await db.query('select * from judge_field_note_edits')).rows.length,0);
 await db.exec("set test.role='admin'");assert.equal((await db.query('select * from judge_field_note_edits')).rows.length,1);await assert.rejects(edit({revision:2,request:second}),/only your own/);
 await db.exec('set role anon');await assert.rejects(edit(),/permission denied/);
 }finally{await db.close();}
});
