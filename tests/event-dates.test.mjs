import test from 'node:test';
import assert from 'node:assert/strict';
import {formatLinkedEventDates} from '../src/eventDates.js';
test('linked event date ranges keep the official calendar day',()=>{
 assert.equal(formatLinkedEventDates('VE-V5-27-12345','2026-12-05T00:00:00Z','2026-12-05T23:00:00Z'),'Dec 5, 2026');
 assert.equal(formatLinkedEventDates('VE-V5-27-12345','2026-12-05','2026-12-06'),'Dec 5, 2026 – Dec 6, 2026');
 assert.equal(formatLinkedEventDates('','2026-12-05',''),'');
 for(const value of ['', 'bad','2026-02-30'])assert.equal(formatLinkedEventDates('code',value,''),'');
});
