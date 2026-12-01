import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('readiness waits for subscription, verifies its own probe and cleans up',async()=>{
  const source=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8').then(text=>text.replace(/\r\n/g,'\n'));
  const start=source.indexOf('    let saved = null;',source.indexOf('function PreEventSystemTest'));
  const end=source.indexOf('\n    try {\n      const parsed = parseTeamsFile',start);
  let subscribed=false,listener,removed=false,deleted=false;
  const results=[];
  const api={
    subscribeEvent(id,onChange,onStatus){listener=onChange;queueMicrotask(()=>{subscribed=true;onStatus('SUBSCRIBED');});return()=>{removed=true;};},
    async addFieldLog(id,row){assert.equal(subscribed,true);listener({table:'field_log',new:{note:'unrelated'}});listener({table:'field_log',new:row});return{id:'probe'};},
    async deleteFieldLog(id){assert.equal(id,'probe');deleted=true;}
  };
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  await new AsyncFunction('api','eventId','addResult',source.slice(start,end))(api,'test',(...args)=>results.push(args));
  assert.equal(results.find(row=>row[0]==='realtime')?.[2],'pass');
  assert.equal(removed,true);assert.equal(deleted,true);
});

