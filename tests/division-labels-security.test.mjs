import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
test('database preserves labels from older sync clients but permits explicit edits',async()=>{
 const db=new PGlite();try{
 await db.exec('create table event_settings(key text,value jsonb)');
 await db.exec(await readFile(new URL('../supabase/preserve-division-labels.sql',import.meta.url),'utf8'));
 const row={id:1,name:'Custom division',customName:true,fieldNames:{'Field 1':'TechBridge Field'},fieldCount:1};
 await db.query('insert into event_settings values ($1,$2)',['vex_divisions',{divisions:[row]}]);
 await db.query('update event_settings set value=$1',[{divisions:[{id:1,name:'Official name',customName:false}]}]);
 assert.deepEqual((await db.query('select value from event_settings')).rows[0].value.divisions,[row]);
 await db.query('update event_settings set value=$1',[{divisions:[{...row,name:'New manual name'}]}]);
 assert.equal((await db.query('select value from event_settings')).rows[0].value.divisions[0].name,'New manual name');
 }finally{await db.close();}
});
