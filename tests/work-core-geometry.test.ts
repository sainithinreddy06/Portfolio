import assert from 'node:assert/strict';
import test from 'node:test';
import { coreFaces, crystalVertices, makeCloud, cloudPosition } from '../src/components/sections/workCoreGeometry.ts';
test('crystal faces have valid indices and all levels span the viewing axis',()=>{
  for(const time of [0,1,8,30,120]){
    const vertices=crystalVertices(time);
    for(const face of coreFaces)assert.ok(face.indices.every(i=>Number.isInteger(i)&&i>=0&&i<vertices.length));
    assert.ok(vertices.every(p=>p.every(Number.isFinite)&&Math.abs(p[1])<2.6));
    assert.ok(Math.min(...vertices.map(p=>p[1]))< -2.3);
    assert.ok(Math.max(...vertices.map(p=>p[1]))>2.3);
  }
});
test('particle clusters are deterministic and their movement remains finite',()=>{
  const points=makeCloud(8400);
  assert.equal(points.length,8400);
  assert.deepEqual(points.slice(0,30),makeCloud(30));
  for(const time of [0,1,8,30,120])for(const p of points)assert.ok(cloudPosition(p,time).every(Number.isFinite));
});
