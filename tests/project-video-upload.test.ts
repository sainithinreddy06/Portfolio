import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authorizeVideoUpload, finalizeVideoUpload, validUploadSize, validVideoPrefix } from '../server/projectVideoStorage';
import { VIDEO_UPLOAD_LIMIT, uploadVideoMime } from '../src/content/videoUpload';

test('upload formats, sizes and basic container signatures', () => {
  assert.equal(uploadVideoMime('DEMO.MP4'), 'video/mp4');
  assert.equal(uploadVideoMime('demo.webm.exe'), undefined);
  assert.equal(VIDEO_UPLOAD_LIMIT, 52_428_800);
  assert.equal(validUploadSize(VIDEO_UPLOAD_LIMIT), true);
  assert.equal(validUploadSize(VIDEO_UPLOAD_LIMIT + 1), false);
  assert.equal(validUploadSize('32'), false);
  const mp4 = Buffer.from('000000186674797069736f6d00000000', 'hex');
  const webm = Buffer.from('1a45dfa39f4282847765626d00000000', 'hex');
  assert.equal(validVideoPrefix(mp4, 'video/mp4'), true);
  assert.equal(validVideoPrefix(webm, 'video/webm'), true);
  assert.equal(validVideoPrefix(mp4, 'video/webm'), false);
  assert.equal(validVideoPrefix(Buffer.alloc(16), 'video/mp4'), false);
});

test('signed upload stays private until size, MIME and signature are verified', async t => {
  const oldUrl = process.env.SUPABASE_URL;
  const oldRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const oldStaging = process.env.SUPABASE_VIDEO_STAGING_BUCKET;
  const oldPublished = process.env.SUPABASE_VIDEO_BUCKET;
  process.env.SUPABASE_URL = 'https://storage.example.invalid';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-role';
  process.env.SUPABASE_VIDEO_STAGING_BUCKET = 'stage';
  process.env.SUPABASE_VIDEO_BUCKET = 'videos';
  t.after(() => {
    for (const [name, value] of Object.entries({ SUPABASE_URL: oldUrl, SUPABASE_SERVICE_ROLE_KEY: oldRole, SUPABASE_VIDEO_STAGING_BUCKET: oldStaging, SUPABASE_VIDEO_BUCKET: oldPublished })) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
  let copies = 0;
  let valid = false;
  t.mock.method(globalThis, 'fetch', async (input: string, init: RequestInit) => {
    const url = new URL(input);
    if (url.pathname.includes('/bucket/')) return Response.json({
      public: url.pathname.endsWith('/videos'), file_size_limit: VIDEO_UPLOAD_LIMIT,
      allowed_mime_types: ['video/mp4', 'video/webm'],
    });
    if (url.pathname.includes('/upload/sign/')) {
      assert.equal((init.headers as Record<string, string>)['x-upsert'], 'false');
      return Response.json({ url: '/object/upload/sign/stage/file?token=test-token' });
    }
    if (url.pathname.includes('/authenticated/')) return new Response(
      valid ? Buffer.from('000000186674797069736f6d00000000', 'hex') : Buffer.alloc(16),
      { status: 206, headers: { 'content-range': 'bytes 0-15/16', 'content-type': 'video/mp4', 'content-length': '16' } },
    );
    if (url.pathname.endsWith('/object/copy')) {
      copies++;
      const copy = JSON.parse(init.body as string);
      assert.equal(copy.bucketId, 'stage');
      assert.equal(copy.destinationBucket, undefined);
      assert.equal(copy.destinationKey, 'verified/' + copy.sourceKey);
      return Response.json({});
    }
    throw new Error('unexpected request');
  });
  const grant = await authorizeVideoUpload('video/mp4', 16);
  assert.match(grant.uploadUrl, /\/stage\/.*\.mp4\?token=test-token$/);
  assert.equal(grant.uploadUrl.includes('test-role'), false);
  await assert.rejects(finalizeVideoUpload(grant.key, 16));
  assert.equal(copies, 0);
  valid = true;
  const result = await finalizeVideoUpload(grant.key, 16);
  assert.equal(copies, 1);
  assert.equal(result.url, '/api/portfolio/video/' + grant.key);
});
