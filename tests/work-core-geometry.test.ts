import assert from 'node:assert/strict';
import test from 'node:test';
import { makeCorePoints, corePosition } from '../src/components/sections/workCoreGeometry.ts';

test('organic core particles are deterministic and stay within projection bounds',()=>{
  const points=makeCorePoints(6400);
  assert.equal(points.length,6400);
  assert.deepEqual(points.slice(0,30),makeCorePoints(30));
  for(const time of [0,1,8,30,120]){
    for(const p of points){
      const q=corePosition(p,time);
      assert.ok([q.x,q.y,q.z].every(Number.isFinite));
      assert.ok(Math.abs(q.x)<1.6&&Math.abs(q.y)<2.4&&Math.abs(q.z)<1.6);
    }
  }
});
