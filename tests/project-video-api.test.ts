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
  const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c6360000000020001e221bc330000000049454e44ae426082', 'hex');
  const poster = (body: Buffer, mime: string, auth = token) => fetch(origin + '/api/admin/project-poster', {
    method: 'POST', headers: { 'Content-Type': mime, Authorization: `Bearer ${auth}` }, body: new Uint8Array(body),
  });
  assert.equal((await poster(png, 'image/png', '')).status, 401);
  assert.equal((await poster(Buffer.alloc(32), 'image/png')).status, 400);
  assert.equal((await poster(png, 'image/jpeg')).status, 400);
  assert.equal((await poster(png, 'image/svg+xml')).status, 400);
  assert.equal((await poster(Buffer.alloc(5 * 1024 * 1024 + 1), 'image/png')).status, 413);
  const uploadedPoster = await poster(png, 'image/png');
  assert.equal(uploadedPoster.status, 200);
  const posterPath = (await uploadedPoster.json()).url;
  assert.match(posterPath, /^\/api\/portfolio\/asset\/poster-[0-9a-f-]+\.png$/);
  assert.equal((await fetch(origin + posterPath, { redirect: 'manual' })).status, 404);
  assert.equal((await fetch(origin + posterPath, { redirect: 'manual', headers: { Authorization: 'Bearer ' + token } })).status, 302);
  await writeFile(path.join(dir, 'public-bucket'), '');
  assert.equal((await poster(png, 'image/png')).status, 503);
  await rm(path.join(dir, 'public-bucket'));
  await writeFile(path.join(dir, 'asset-fail'), '');
  assert.equal((await poster(png, 'image/png')).status, 503);
  await rm(path.join(dir, 'asset-fail'));
  assert.equal((await post('/api/admin/project-video/authorize', { mime: 'video/mp4', size: 999999999 }, token)).status, 400);
  assert.equal((await post('/api/admin/project-video/finalize', { key: '../demo.mp4', size: 32 }, token)).status, 400);
  const snapshot = async () => (await fetch(origin + '/api/admin/portfolio', { headers: { Authorization: `Bearer ${token}` } })).json();
  const original = await snapshot();
  const gallery = structuredClone(original);
  const project = gallery.content.projects[0];
  delete project.videoUrl;
  delete project.videoMimeType;
  delete project.videoPoster;
  delete project.videoCaptions;
  project.galleryPoster = posterPath;
  assert.equal((await post('/api/portfolio/save', gallery)).status, 401);
  assert.equal((await post('/api/portfolio/save', gallery, token)).status, 200);
  assert.equal((await snapshot()).content.projects[0].galleryPoster, posterPath);
  assert.equal((await fetch(origin + posterPath, { redirect: 'manual' })).status, 302);
  const badGallery = await snapshot();
  badGallery.content.projects[0].galleryPoster = 'javascript:alert(1)';
  assert.equal((await post('/api/portfolio/save', badGallery, token)).status, 400);
  const restored = await snapshot();
  restored.content = original.content;
  assert.equal((await post('/api/portfolio/save', restored, token)).status, 200);
  assert.equal((await fetch(origin + posterPath, { redirect: 'manual' })).status, 404);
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
