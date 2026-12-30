import test from 'node:test';
import assert from 'node:assert/strict';
import {nextSkillsCallSeconds,skillsCallCountdown,formatSkillsCallCountdown} from '../src/skillsQueueCalls.js';

test('next call countdown follows the server call time and rounds remaining seconds up',()=>{
  const now=Date.parse('2026-12-30T12:00:00Z'),call={created_at:new Date(now).toISOString()};
  assert.equal(nextSkillsCallSeconds(call,8,now),8);
  assert.equal(nextSkillsCallSeconds(call,8,now+1000),7);
  assert.equal(nextSkillsCallSeconds(call,8,now+7999),1);
  assert.equal(nextSkillsCallSeconds(call,8,now+8000),0);
  assert.equal(nextSkillsCallSeconds(call,8,now+10000),0);
});

test('saved interval changes and a new server call immediately update the countdown',()=>{
  const now=Date.parse('2026-12-30T12:00:00Z'),call={created_at:new Date(now-10000).toISOString()};
  assert.equal(nextSkillsCallSeconds(call,30,now),20);
  assert.equal(nextSkillsCallSeconds(call,3,now),0);
  assert.equal(nextSkillsCallSeconds({created_at:new Date(now).toISOString()},300,now),300);
  assert.equal(nextSkillsCallSeconds(null,8,now),0);
  assert.equal(nextSkillsCallSeconds({created_at:'invalid'},8,now),0);
});

test('shared server deadline controls both countdowns without an eight-second fallback',()=>{
 const now=Date.parse('2026-12-30T12:00:00Z');
 assert.equal(skillsCallCountdown(new Date(now+60000).toISOString(),now),60);
 assert.equal(skillsCallCountdown(new Date(now+29001).toISOString(),now),30);
 assert.equal(skillsCallCountdown(new Date(now-1000).toISOString(),now),0);
 assert.equal(skillsCallCountdown(null,now),null);
 assert.equal(skillsCallCountdown('invalid',now),null);
 assert.equal(formatSkillsCallCountdown(60),'1:00');assert.equal(formatSkillsCallCountdown(7),'0:07');
});
