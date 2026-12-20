import test from 'node:test';
import assert from 'node:assert/strict';
import {pinInteractionPoints,calculateMatchAffecting as calc} from '../src/matchAffecting.js';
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
