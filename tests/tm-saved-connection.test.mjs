import test from 'node:test';
import assert from 'node:assert/strict';
import {readTmConnection,saveTmConnection,forgetTmConnection} from '../src/tmSavedConnection.js';
test('credentials are device-local and event-scoped; missing scope and unavailable storage are safe',()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 try{
  assert.equal(saveTmConnection('HS',{address:' 192.168.1.1 ',apiKey:' hs-key '}),true);
  assert.deepEqual(readTmConnection('HS'),{address:'192.168.1.1',apiKey:'hs-key'});assert.equal(readTmConnection('MS'),null);
  saveTmConnection('MS',{address:'192.168.1.2',apiKey:'ms-key'});forgetTmConnection('HS');assert.equal(readTmConnection('HS'),null);assert.equal(readTmConnection('MS').apiKey,'ms-key');
  assert.equal(saveTmConnection('',{address:'x',apiKey:'key'}),false);
  globalThis.localStorage={getItem:()=>{throw Error('unavailable');},setItem:()=>{throw Error('unavailable');},removeItem:()=>{throw Error('unavailable');}};
  assert.equal(readTmConnection('HS'),null);assert.equal(saveTmConnection('HS',{address:'x',apiKey:'key'}),false);assert.doesNotThrow(()=>forgetTmConnection('HS'));
 }finally{delete globalThis.localStorage;}
});
