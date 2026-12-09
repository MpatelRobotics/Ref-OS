import test from 'node:test';
import assert from 'node:assert/strict';
import { readAnnouncement, announcementPayload, announcementForDevice } from '../src/announcements.js';
test('legacy messages remain broadcast and invalid JSON stays readable',()=>{
  for(const note of ['Old announcement','{broken','{"hello":true}']){
    assert.equal(readAnnouncement({note}).message,note);
    assert.equal(announcementForDevice({note},'any'),true);
  }
});
test('versioned messages preserve urgency, recipients, and length limits',()=>{
  const entry={note:announcementPayload({message:' Check field 1 ',urgent:true,recipients:[{id:'a',name:'Alex'}]})};
  assert.equal(readAnnouncement(entry).message,'Check field 1');assert.equal(readAnnouncement(entry).urgent,true);
  assert.equal(announcementForDevice(entry,'a'),true);assert.equal(announcementForDevice(entry,'b'),false);
  assert.throws(()=>announcementPayload({message:' '}));assert.throws(()=>announcementPayload({message:'a'.repeat(501)}));
});
