import test from 'node:test';
import assert from 'node:assert/strict';
import {skillsClosingTimeToUTC,localSkillsClosingTime,skillsClosingNotice,formatSkillsClosingCountdown} from '../src/skillsQueueClosing.js';
test('closing time uses the event time zone and changes at the exact closing instant',()=>{
 const closesAt=skillsClosingTimeToUTC('2026-12-14T16:00','America/New_York');assert.equal(closesAt,'2026-12-14T21:00:00.000Z');assert.equal(localSkillsClosingTime(closesAt,'America/New_York'),'2026-12-14T16:00');
 const value={closesAt,timeZone:'America/New_York'};assert.equal(skillsClosingNotice(value,Date.parse(closesAt)-1).closed,false);assert.equal(skillsClosingNotice(value,Date.parse(closesAt)).closed,true);assert.equal(skillsClosingNotice(null),null);assert.equal(skillsClosingNotice({closesAt:'invalid'}),null);
 assert.throws(()=>skillsClosingTimeToUTC('2027-03-14T02:30','America/New_York'),/does not exist/);
});

test('countdown shows hours, minutes and seconds without going negative',()=>{
 assert.equal(formatSkillsClosingCountdown(3661),'01:01:01');assert.equal(formatSkillsClosingCountdown(1),'00:00:01');assert.equal(formatSkillsClosingCountdown(-2),'00:00:00');assert.equal(formatSkillsClosingCountdown(90000),'25:00:00');const value={closesAt:'2026-12-14T21:00:00Z',timeZone:'UTC'};assert.equal(skillsClosingNotice(value,Date.parse(value.closesAt)-1).remainingSeconds,1);assert.equal(skillsClosingNotice(value,Date.parse(value.closesAt)+1000).remainingSeconds,0);
});

test('closing warnings start strictly below five minutes and two minutes',()=>{
 const value={closesAt:'2026-12-14T21:00:00Z',timeZone:'UTC'},end=Date.parse(value.closesAt);
 assert.equal(skillsClosingNotice(value,end-300000).urgent,false);assert.equal(skillsClosingNotice(value,end-299000).urgent,true);assert.equal(skillsClosingNotice(value,end-120000).critical,false);assert.equal(skillsClosingNotice(value,end-119000).critical,true);assert.equal(skillsClosingNotice(value,end).critical,false);
});

test('final minute starts strictly below sixty seconds',()=>{
 const value={closesAt:'2026-12-14T21:00:00Z',timeZone:'UTC'},end=Date.parse(value.closesAt);
 assert.equal(skillsClosingNotice(value,end-60000).finalMinute,false);assert.equal(skillsClosingNotice(value,end-59000).finalMinute,true);assert.equal(skillsClosingNotice(value,end).finalMinute,false);
});
