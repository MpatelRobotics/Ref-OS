import test from 'node:test';
import assert from 'node:assert/strict';
import {splitPaneBounds} from '../desktop/splitLayout.mjs';
test('2 through 16 panels fit below controls without overlapping',()=>{
 for(const count of [2,4,6,8,12,16])for(const [width,height] of [[940,600],[1920,1080]]){
  const boxes=splitPaneBounds(width,height,count);
  for(const [i,a] of boxes.entries()){
   assert.ok(a.width>0&&a.height>0&&a.y>=86&&a.x>=0&&a.x+a.width<=width&&a.y+a.height<=height);
   for(const b of boxes.slice(i+1))assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y);
  }
 }
 const focused=splitPaneBounds(1920,1080,16,12);assert.equal(focused.filter(b=>b.visible).length,1);assert.equal(focused[12].width,1920);
});
