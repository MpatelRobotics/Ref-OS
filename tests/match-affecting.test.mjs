import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateSg10Match,sg10InteractionPoints,pinInteractionPoints,calculateMatchAffecting as calc} from '../src/matchAffecting.js';
test('SG10 values each interaction independently',()=>{
 assert.deepEqual([0,1,2,3,4,5,20].map(pinInteractionPoints),[0,10,20,30,50,50,50]);
 assert.equal(calc(100,0,[2,2],[]).redPoints,40);
 assert.equal(calc(100,0,[4],[]).redPoints,50);
 assert.equal(calc(100,0,[4,4],[]).redPoints,100);
});
test('a winning alliance dropping to a tie or loss is match affecting',()=>{
 assert.equal(calc(100,90,[1],[]).redAffecting,true);
 assert.equal(calc(100,90,[2],[]).redAffecting,true);
 assert.equal(calc(100,80,[1],[]).affecting,false);
 assert.equal(calc(90,100,[],[1]).blueAffecting,true);
});
test('both alliance adjustments apply simultaneously',()=>{
 const equal=calc(100,90,[2],[2]);assert.equal(equal.affecting,false);
 const reversed=calc(100,90,[4],[1]);assert.equal(reversed.redAffecting,true);assert.equal(reversed.blueAffecting,false);
 const tied=calc(100,100,[1],[]);assert.equal(tied.redAffecting,true);
 assert.equal(calc(100,100,[1],[1]).affecting,false);
 assert.equal(calc(90,100,[4],[]).affecting,false);
});
test('invalid scores and pin counts are rejected',()=>{
 for(const count of [-1,1.5,NaN,Infinity])assert.throws(()=>pinInteractionPoints(count));
 assert.throws(()=>calc(-1,10,[],[]));assert.throws(()=>calc(10,0,[1.2],[]));
});

const robot=(color,team,pins)=>({color,team,interactions:pins.map(pins=>({kind:'neutral',pins}))});
test('Q&A 3233 official elimination examples, including double match affecting simulated tie',()=>{
 const scenario=(redScore,blueScore,red,blue)=>calculateSg10Match({redScore,blueScore,elimination:true,robots:[robot('red','R1',[red]),robot('blue','B1',[blue])]});
 const one=scenario(42,50,3,1);assert.equal(one.affecting,false);assert.equal(one.redCheck,12);assert.equal(one.blueCheck,40);
 const two=scenario(75,90,2,4);assert.equal(two.blueAffecting,true);assert.equal(two.redAffecting,false);
 const three=scenario(80,60,3,1);assert.equal(three.simultaneousTie,true);assert.equal(three.redAffecting,true);assert.equal(three.blueAffecting,true);
});
test('Q&A 3244 qualification examples keep partners separate',()=>{
 const robots=[robot('red','R1',[1]),robot('red','R2',[1,2]),robot('blue','B1',[0]),robot('blue','B2',[0])];
 for(const [margin,expected] of [[10,[true,true]],[15,[false,true]],[40,[false,false]]]){
  const result=calculateSg10Match({redScore:100,blueScore:100-margin,robots,elimination:false});
  assert.deepEqual(result.robots.slice(0,2).map(r=>r.affecting),expected);
 }
 const elimination=calculateSg10Match({redScore:100,blueScore:60,robots,elimination:true});assert.equal(elimination.redAffecting,true);
});
test('Q&A 3250 and 3249 exclusions do not add SG10 values; 3232 neutral pins count without color ownership',()=>{
 assert.equal(sg10InteractionPoints({kind:'own_goal',pins:8}),0);
 assert.equal(sg10InteractionPoints({kind:'failed_attempt',pins:6}),0);
 assert.equal(sg10InteractionPoints({kind:'neutral',pins:5}),50);
 assert.equal(sg10InteractionPoints({kind:'neutral',pins:3,color:'red',placedBy:'red'}),30);
});
test('qualification opposing robot checks never silently combine partners',()=>{
 const result=calculateSg10Match({redScore:100,blueScore:90,elimination:false,robots:[robot('red','R1',[2]),robot('blue','B1',[0]),robot('blue','B2',[1]),robot('blue','B3',[4])]});
 assert.equal(result.robots[0].checks.length,2);assert.equal(result.robots[0].review,true);
 assert.deepEqual(result.robots[0].checks.map(c=>c.bluePoints),[10,50]);
});
