import test from 'node:test';
import assert from 'node:assert/strict';
import {buildContactDirectory,saveContactDirectory} from '../src/contactDirectory.js';
const profiles=[{userId:'one',fullName:'Maharshi Patel',nickname:'Maharshi',role:'Admin'},{userId:'two',fullName:'Maharshi Patel',nickname:'Maharshi',role:'Developer'}];
test('deleted auto-generated cards stay deleted across profile refreshes and reload',()=>{
 const before=buildContactDirectory(null,profiles);
 const saved=saveContactDirectory(null,[before[1]],['one']);
 assert.deepEqual(buildContactDirectory(JSON.parse(JSON.stringify(saved)),profiles),[before[1]]);
 const empty=saveContactDirectory(saved,[],['two']);
 assert.deepEqual(buildContactDirectory(empty,profiles),[]);
});
test('edits and order override profiles without merging different people with the same name',()=>{
 const cards=buildContactDirectory([],profiles);
 const edited={...cards[1],name:'Corrected name',location:'Field 2'};
 const saved=saveContactDirectory([], [edited,cards[0]]);
 assert.deepEqual(buildContactDirectory(saved,profiles),[edited,cards[0]]);
 assert.equal(buildContactDirectory(saved,[...profiles,{userId:'three',nickname:'New'}]).length,3);
});
test('manual deletion and legacy contacts remain compatible',()=>{
 assert.equal(buildContactDirectory(undefined,[],[{name:'Legacy'}])[0].name,'Legacy');
 assert.deepEqual(buildContactDirectory(saveContactDirectory([],[]),[],[{name:'Legacy'}]),[]);
 assert.equal(buildContactDirectory([{name:'Manual'}],profiles).length,3);
});
