import test from 'node:test';
import assert from 'node:assert/strict';
import {parseViolationRuleNotes,validViolationRuleDetails,formatViolationRuleNotes} from '../src/violationRuleNotes.js';
test('SG9 and SG10 details are optional; entered counts must be positive whole numbers',()=>{
 const empty=parseViolationRuleNotes().details;
 assert.equal(validViolationRuleDetails(['SG9','SG10'],empty),true);
 for(const action of ['Touch','Descore']){
  assert.equal(validViolationRuleDetails(['SG9'],{...empty,sg9Action:action}),true);
  for(const count of ['0','-1','1.5'])assert.equal(validViolationRuleDetails(['SG9'],{...empty,sg9Action:action,sg9Count:count}),false);
  assert.equal(validViolationRuleDetails(['SG9'],{...empty,sg9Action:action,sg9Count:'3'}),true);
 }
 for(const action of ['Cover','Push'])assert.equal(validViolationRuleDetails(['SG9'],{...empty,sg9Action:action}),true);
 assert.equal(validViolationRuleDetails(['SG10'],empty),true);
 assert.equal(validViolationRuleDetails(['SG10'],{...empty,sg10Count:'4'}),true);
 assert.equal(validViolationRuleDetails([],empty),true);
});
test('editing restores details without duplicating notes and deselecting removes automatic details',()=>{
 const details={sg9Action:'Descore',sg9Count:'2',sg10Count:'3'};
 const notes=formatViolationRuleNotes('Ref spoke to team.',['SG9','SG10'],details);
 assert.equal(notes,'Ref spoke to team.\n[SG9] Descore; count: 2\n[SG10] Descored: 3');
 assert.deepEqual(parseViolationRuleNotes(notes),{notes:'Ref spoke to team.',details,ruleNotes:{}});
 assert.equal(formatViolationRuleNotes('Ref spoke to team.',[],details),'Ref spoke to team.');
 assert.equal(formatViolationRuleNotes('', ['SG9'],{...details,sg9Action:'Push'}),'[SG9] Push');
 assert.equal(formatViolationRuleNotes('', ['SG9','SG10'],parseViolationRuleNotes().details),'');
 assert.equal(formatViolationRuleNotes('', ['SG9'],{...details,sg9Action:'Touch',sg9Count:''}),'[SG9] Touch');
});

test('per-rule multiline notes round-trip and stay with only their selected severity group',()=>{
 const details={sg9Action:'Touch',sg9Count:'2',sg10Count:''},ruleNotes={SG9:'Touch observed\nDriver notified',SG10:'Another observation'};
 const full=formatViolationRuleNotes('General context',['SG9','SG10'],details,ruleNotes);
 const parsed=parseViolationRuleNotes(full);assert.deepEqual(parsed.ruleNotes,ruleNotes);assert.equal(parsed.notes,'General context');
 assert.equal(formatViolationRuleNotes(parsed.notes,['SG9','SG10'],parsed.details,parsed.ruleNotes),full);
 const minor=formatViolationRuleNotes('', ['SG9'],details,ruleNotes);assert.match(minor,/Touch observed/);assert.doesNotMatch(minor,/Another observation/);
 assert.equal(parseViolationRuleNotes(formatViolationRuleNotes('', ['CUSTOM_RULE'],{}, {CUSTOM_RULE:'Custom note'})).ruleNotes.CUSTOM_RULE,'Custom note');
 const iq=parseViolationRuleNotes('[SG9] Touch\n[G1 note] Helpful detail',false);assert.equal(iq.notes,'[SG9] Touch');assert.equal(iq.ruleNotes.G1,'Helpful detail');
});
