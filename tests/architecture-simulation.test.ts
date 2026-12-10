import test from 'node:test';
import assert from 'node:assert/strict';
import { describeStage, nextWorkflowTick } from '../src/components/sections/architectureSimulation.ts';
test('workflow visits every stage and transfer in order, then loops', () => {
  for(let count=1;count<=30;count++) {
    let tick=0;
    for(let i=0;i<count*2-1;i++) { assert.equal(tick,i); assert.ok(Math.floor(tick/2)<count); tick=nextWorkflowTick(tick,count); }
    assert.equal(tick,0);
  }
  assert.equal(nextWorkflowTick(0,0),0);
});
test('unknown admin-edited stages do not invent input or output', () => {
  const detail=describeStage('unknown',{id:'a',label:'Custom stage',sublabel:'Custom purpose',status:'Planned'});
  assert.equal(detail.role,'Custom purpose');
  assert.match(detail.input,/Not specified/);
  assert.match(detail.output,/Not specified/);
});
