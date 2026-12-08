import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {buildJudgeFieldNotesPdf} from '../src/judgeFieldNotesPdf.js';
test('long private notes and long unbroken text paginate into a valid PDF',async()=>{
 const bytes=await buildJudgeFieldNotesPdf({eventName:'Test Event',sessionName:'Session 2',divisions:[{id:1,name:'Speed School Division'}],rows:[{team:'123A',division_id:1,submitted_by:'Field Ref',context_type:'skills',match_ref:'Driver Skills 2',sentiment:'positive',created_at:'2026-12-08T12:00:00Z',note:('Full note text.\n').repeat(250)+'x'.repeat(2000)+' \u{1F916}'},{team:'456B',division_id:2,submitted_by:'Second Ref',context_type:'non_match',sentiment:'negative',note:'Last note remains in the export.'}]});
 const pdf=await PDFDocument.load(bytes);
 assert.ok(pdf.getPageCount()>2);
 assert.equal(pdf.getTitle(),'Field notes to judges - Test Event');
 for(const page of pdf.getPages())assert.deepEqual(page.getSize(),{width:612,height:792});
});
