import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeDivisions,validateDivisions,divisionFieldNames,expandDivisions} from '../src/divisionConfiguration.js';
const fields={'Field 1':'Nucor Field','Field 2':'United Rentals Field','Field 3':'Central Kentucky Installers Field'};
test('expand any event to 12, 16 or 24 divisions without replacing existing IDs or fields',()=>{
 const original=[{id:0,name:'Original division',fieldCount:3,fieldNames:fields},{id:17,name:'Division 3',fieldCount:3,fieldNames:fields}];
 for(const count of [12,16,24]){
  const rows=validateDivisions(expandDivisions(original,count));
  assert.equal(rows.length,count);assert.equal(new Set(rows.map(r=>r.id)).size,count);
  assert.equal(new Set(rows.map(r=>r.name)).size,count);assert.equal(rows[0].id,0);assert.equal(rows[1].id,17);
  assert.deepEqual(rows[0].fieldNames,fields);assert.equal(rows[2].id,18);
  const synced=mergeDivisions(JSON.parse(JSON.stringify(rows)),rows.map(r=>({id:r.id,name:'Default'})));
  assert.deepEqual(synced.map(r=>r.name),rows.map(r=>r.name));
 }
 assert.deepEqual(expandDivisions(original,2),original);
 for(const value of [1,0,-2,2.5,'',1001])assert.throws(()=>expandDivisions(original,value));
});
test('sync preserves custom names and fields while refreshing uncustomized divisions',()=>{
 const saved=[{id:1,name:'Tech Bridge Division',customName:true,fieldNames:fields,fieldCount:3},{id:7,name:'Skills'}];
 const merged=mergeDivisions(saved,[{id:1,name:'Official Division'},{id:2,name:'Division 2'}]);
 assert.equal(merged.find(d=>d.id===1).name,'Tech Bridge Division');assert.equal(merged[0].customName,true);assert.deepEqual(merged[0].fieldNames,fields);assert.equal(merged.length,3);
 assert.equal(mergeDivisions([{id:1,name:'Old'}],[{id:1,name:'Updated'}])[0].name,'Updated');
});
test('field and division validation rejects ambiguous names without rejecting identical fields in separate divisions',()=>{
 const row={id:1,name:' One ',fieldCount:3,fieldNames:fields};
 assert.equal(validateDivisions([row,{...row,id:2,name:'Two'}])[0].name,'One');
 for(const rows of [[],[row,{...row,id:2,name:'one'}],[{...row,fieldNames:{...fields,'Field 2':'nucor field'}}],[{...row,fieldCount:0}],[row,{...row,name:'Two'}]])assert.throws(()=>validateDivisions(rows));
});
test('synced schedules keep display overrides for each division',()=>{
 assert.deepEqual(divisionFieldNames({fieldNames:fields},['Field 1','Field 2']),fields);
 assert.equal(divisionFieldNames({fieldNames:fields})['Field 2'],'United Rentals Field');
 assert.equal(divisionFieldNames({fieldNames:{'Field 1':'Henkel'}})['Field 1'],'Henkel');
 assert.deepEqual(divisionFieldNames({fieldNames:fields},['Nucor','Other']),fields);
});

test('Default and numbered placeholder sync names cannot erase a saved division name',()=>{
 const saved=[{id:1,name:'University of Louisville Speed School Division',customName:true}];
 for(const name of ['Default','default','Default Division','Division 1','Division']) {
  const merged=mergeDivisions(saved,[{id:1,name}]);
  assert.equal(merged[0].name,saved[0].name);assert.equal(merged[0].customName,true);
 }
 assert.equal(mergeDivisions([],[{id:1,name:'Default'}])[0].name,'Default');
});

test('reopening after an update and repeated discovery retain saved customization',()=>{
 const saved=validateDivisions([{id:1,name:'University of Louisville Speed School Division',fieldNames:fields,fieldCount:3}]);
 let reopened=JSON.parse(JSON.stringify(saved));
 for(const name of ['Official Division','Default','Tech Bridge Division'])reopened=mergeDivisions(reopened,[{id:1,name}]);
 assert.equal(reopened[0].name,saved[0].name);
 assert.equal(reopened[0].customName,true);
 assert.deepEqual(divisionFieldNames(reopened[0],['Field 1','Field 2','Field 3']),fields);
});
