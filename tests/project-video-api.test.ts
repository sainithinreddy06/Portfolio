import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('authenticated video save, replacement, failure and removal preserve project data', { timeout: 30000 }, async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'portfolio-video-'));
  await mkdir(path.join(dir, 'data'));
  await writeFile(path.join(dir, 'data/syncedPortfolio.json'), await readFile(new URL('../data/syncedPortfolio.json', import.meta.url)));
  await writeFile(path.join(dir, 'github.json'), '{"list":[],"details":{}}');
  const child = fork(new URL('./fixtures/publication-server.mjs', import.meta.url), ['--production', '--port', '0'], {
    cwd: dir, execArgv: ['--import', import.meta.resolve('tsx')], silent: true,
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, NODE_ENV: 'production',
      ADMIN_EMAIL: 'editor@example.invalid', ADMIN_PASSWORD: 'disposable-password', GITHUB_USERNAME: 'owner',
      SUPABASE_URL: 'https://storage.invalid', SUPABASE_SERVICE_ROLE_KEY: 'fixture-role' },
  });
  child.stdout?.resume();
  child.stderr?.resume();
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill('SIGTERM');
      await exited;
    }
    await rm(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  });
  const [{ port }] = await once(child, 'message');
  const origin = `http://127.0.0.1:${port}`;
  const post = (route: string, body: unknown, token = '') => fetch(origin + route, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body),
  });
  assert.equal((await post('/api/portfolio/save', {})).status, 401);
  assert.equal((await post('/api/admin/project-video/authorize', {})).status, 401);
  assert.equal((await post('/api/admin/project-video/finalize', {})).status, 401);
  const { token } = await (await post('/api/admin/login', { email: 'editor@example.invalid', password: 'disposable-password' })).json();
  assert.ok(token);
  assert.equal((await post('/api/admin/project-video/authorize', { mime: 'video/mp4', size: 999999999 }, token)).status, 400);
  assert.equal((await post('/api/admin/project-video/finalize', { key: '../demo.mp4', size: 32 }, token)).status, 400);
  const snapshot = async () => (await fetch(origin + '/api/admin/portfolio', { headers: { Authorization: `Bearer ${token}` } })).json();
  const original = await snapshot();
  for (const extension of ['webm', 'mp4']) {
    const state = await snapshot();
    state.content.projects[0].videoUrl = `https://media.example.invalid/demo.${extension}`;
    state.content.projects[0].videoMimeType = `video/${extension}`;
    assert.equal((await post('/api/portfolio/save', state, token)).status, 200);
    assert.equal((await snapshot()).content.projects[0].videoUrl, state.content.projects[0].videoUrl);
  }
  const extensionless = await snapshot();
  extensionless.content.projects[0].videoUrl = 'https://media.example.invalid/download?id=demo';
  extensionless.content.projects[0].videoMimeType = 'video/mp4';
  assert.equal((await post('/api/portfolio/save', extensionless, token)).status, 200);
  assert.equal((await snapshot()).content.projects[0].videoUrl, extensionless.content.projects[0].videoUrl);
  const drive = await snapshot();
  drive.content.projects[0].videoUrl = 'https://drive.google.com/file/d/abcDEF0123_-example/view?usp=sharing';
  delete drive.content.projects[0].videoMimeType;
  drive.content.projects[0].videoPoster = 'https://media.example.invalid/project-cover.webp';
  assert.equal((await post('/api/portfolio/save', drive, token)).status, 200);
  assert.equal((await snapshot()).content.projects[0].videoUrl, drive.content.projects[0].videoUrl);
  assert.equal((await snapshot()).content.projects[0].videoPoster, drive.content.projects[0].videoPoster);
  const saved = await snapshot();
  const invalid = structuredClone(saved);
  invalid.content.projects[0].videoUrl = 'javascript:alert(1)';
  assert.equal((await post('/api/portfolio/save', invalid, token)).status, 400);
  assert.deepEqual((await snapshot()).content, saved.content);
  const removed = structuredClone(saved);
  delete removed.content.projects[0].videoUrl;
  delete removed.content.projects[0].videoMimeType;
  delete removed.content.projects[0].videoPoster;
  await writeFile(path.join(dir, 'save-fail'), '');
  assert.equal((await post('/api/portfolio/save', removed, token)).status, 503);
  assert.deepEqual((await snapshot()).content, saved.content);
  await rm(path.join(dir, 'save-fail'));
  assert.equal((await post('/api/portfolio/save', removed, token)).status, 200);
  assert.deepEqual((await snapshot()).content.projects, original.content.projects);
});
