import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoverLiveDeployment, fetchRepositoryData, parseReadmeContent } from '../server/githubService.ts';

test('README discovery uses the same deployment host policy as verification', () => {
  const live = 'https://example.netlify.app/demo';
  const text = 'https://example.org/path.vercel.app https://example.pages.dev.invalid ' + live;
  assert.equal(parseReadmeContent(text).discoveredLiveUrl, live);
  assert.equal(parseReadmeContent('http://example.pages.dev').discoveredLiveUrl, undefined);
});

test('GitHub requests reject ambiguous repository names and disallow redirects', async t => {
  const calls: string[] = [];
  const redirects: (RequestRedirect | undefined)[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push(String(url));
    redirects.push(init.redirect);
    return new Response(null, { status: 404 });
  });
  assert.equal(await fetchRepositoryData('owner', '..', 1), null);
  assert.equal(await discoverLiveDeployment('owner', 'nested/name', null), null);
  assert.equal(calls.length, 0);
  await discoverLiveDeployment('owner', 'project.v1', null);
  assert.deepEqual(redirects, ['error', 'error']);
  assert.deepEqual(calls, ['https://api.github.com/repos/owner/project.v1/pages',
    'https://api.github.com/repos/owner/project.v1/deployments']);
});
