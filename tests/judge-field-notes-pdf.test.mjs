import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {buildJudgeFieldNotesPdf,judgeFieldNoteSubmitter} from '../src/judgeFieldNotesPdf.js';
test('long private notes and long unbroken text paginate into a valid PDF',async()=>{
 const bytes=await buildJudgeFieldNotesPdf({templateBytes:readFileSync(new URL('../public/templates/ref-os-field-note-to-judge-advisor.pdf',import.meta.url)),eventName:'Test Event',sessionName:'Session 2',divisions:[{id:1,name:'Speed School Division'}],rows:[{team:'123A',division_id:1,submitted_by:'Field Ref',context_type:'skills',match_ref:'Driver Skills 2',sentiment:'positive',created_at:'2026-12-08T12:00:00Z',note:('Full note text.\n').repeat(250)+'x'.repeat(2000)+' \u{1F916}'},{team:'456B',division_id:2,submitted_by:'Second Ref',context_type:'non_match',sentiment:'negative',note:'Last note remains in the export.'}]});
 const pdf=await PDFDocument.load(bytes);
 assert.ok(pdf.getPageCount()>2);
 assert.equal(pdf.getTitle(),'Field notes to judges - Test Event');
 for(const page of pdf.getPages())assert.deepEqual(page.getSize(),{width:612,height:792});
});

test('export names use the directory author identity and avoid ambiguous nickname matches',()=>{
 const contacts=[{_volunteerUserId:'one',nickname:'Alex',name:'Alex Smith'},{_volunteerUserId:'two',nickname:'Alex',name:'Alex Jones'},{nickname:'Sam',name:'Samantha Lee'}];
 assert.equal(judgeFieldNoteSubmitter({created_by:'one',submitted_by:'Old nickname'},contacts),'Alex (Alex Smith)');
 assert.equal(judgeFieldNoteSubmitter({submitted_by:'Sam'},contacts),'Sam (Samantha Lee)');
 assert.equal(judgeFieldNoteSubmitter({submitted_by:'Alex'},contacts),'Alex');
 assert.equal(judgeFieldNoteSubmitter({submitted_by:'Former Ref'},contacts),'Former Ref');
 assert.equal(judgeFieldNoteSubmitter({submitted_by:'REF-OS'},[{name:'REF-OS',person:'Maharshi Patel'}]),'REF-OS (Maharshi Patel)');
});
