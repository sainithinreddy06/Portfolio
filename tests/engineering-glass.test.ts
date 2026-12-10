import assert from 'node:assert/strict';
import test from 'node:test';
import { createGlassShards, GLASS_BREAK_MS } from '../src/components/sections/engineeringGlass.ts';

test('irregular glass mesh covers the entire pane for every supported impact position', () => {
  for (const x of [-100,0,150,275,500,725,850,1000,1100]) {
    for (const y of [-100,0,100,200,300,400,500,600,700]) {
      const shards = createGlassShards(x,y);
      assert.equal(shards.length,84);
      assert.ok(shards.every(shard => shard.area > 0 && shard.duration + shard.delay < GLASS_BREAK_MS));
      assert.ok(Math.abs(shards.reduce((sum,shard) => sum+shard.area,0)-600000)<1e-6);
      for (const shard of shards) {
        for (const pair of shard.points.split(' ')) {
          const [px,py] = pair.split(',').map(Number);
          assert.ok(px >= 0 && px <= 1000 && py >= 0 && py <= 600);
        }
      }
      assert.deepEqual(shards,createGlassShards(x,y));
    }
  }
});
