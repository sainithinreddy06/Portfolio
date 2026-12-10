import test from 'node:test';
import assert from 'node:assert/strict';
import { describeStage, describeProcess, workflowMoment, nextWorkflowTick } from '../src/components/sections/architectureSimulation.ts';
test('workflow visits three operations per stage, transfers between stages, then loops', () => {
  for(let count=1;count<=30;count++) {
    let tick=0;
    for(let i=0;i<count*4-1;i++) {
      assert.equal(tick,i);
      const moment=workflowMoment(tick,count);
      assert.equal(moment.index,Math.floor(i/4));
      assert.equal(moment.actionIndex,Math.min(i%4,2));
      assert.equal(moment.transferring,i%4===3);
      tick=nextWorkflowTick(tick,count);
    }
    assert.equal(tick,0);
  }
  assert.equal(nextWorkflowTick(0,0),0);
});
test('unknown admin-edited stages do not invent operations or input/output', () => {
  const node={id:'a',label:'Custom stage',sublabel:'Custom purpose',status:'Planned' as const};
  const detail=describeStage('unknown',node);
  assert.equal(detail.role,'Custom purpose');
  assert.match(detail.input,/Not specified/);
  assert.match(detail.output,/Not specified/);
  const actions=describeProcess('unknown',node);
  assert.equal(actions.length,3);
  assert.equal(actions[1].title,'Custom purpose');
  assert.equal(actions[1].input,'Not specified');
});
test('known proof-engine stage describes evidence evaluation, not live execution',()=>{
  const actions=describeProcess('pravaah',{id:'3',label:'Proof Engine',status:'Prototype'});
  assert.deepEqual(actions.map(action=>action.visual),['scan','match','review']);
  assert.equal(actions[1].input,'Evidence and rules');
});
