import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

let scripts = 0;
async function inspect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { await inspect(file); continue; }
    assert.ok(!entry.name.endsWith('.map'), 'Client source map in build');
    if (!/\.(?:js|html|css|json)$/.test(entry.name)) continue;
    const body = await readFile(file, 'utf8');
    assert.ok(!body.includes('portfolio-build-private-canary'), 'Private build marker reached the client');
    assert.ok(!/sourceMappingURL=/.test(body), 'Client advertises a source map');
    if (entry.name.endsWith('.js')) scripts++;
  }
}
await inspect('dist');
assert.ok(scripts > 0);
console.log('Checked production assets, including', scripts, 'JavaScript files.');
