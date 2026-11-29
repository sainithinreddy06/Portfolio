import { randomUUID } from 'node:crypto';
import { StoreError } from './portfolioStore';
import { VIDEO_UPLOAD_LIMIT, uploadVideoMime, type UploadVideoMime } from '../src/content/videoUpload';

function configuration() {
  const raw = process.env.SUPABASE_URL;
  const role = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const staging = process.env.SUPABASE_VIDEO_STAGING_BUCKET || 'project-video-staging';
  const published = process.env.SUPABASE_VIDEO_BUCKET || 'project-videos';
  if (!raw || !role || staging === published || ![staging, published].every(value => /^[a-zA-Z0-9_-]+$/.test(value))) {
    throw new StoreError(503, 'Video storage is not configured.');
  }
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new StoreError(503, 'Video storage is not configured.');
  }
  return { base: url.origin + '/storage/v1', role, staging, published };
}

type Config = ReturnType<typeof configuration>;

async function storage(config: Config, route: string, init: RequestInit = {}) {
  try {
    return await fetch(config.base + route, {
      ...init,
      headers: { Authorization: 'Bearer ' + config.role, apikey: config.role, ...init.headers },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new StoreError(503, 'Video storage is unavailable.');
  }
}

async function checkedJson(response: Response) {
  if (!response.ok) {
    await response.body?.cancel();
    throw new StoreError(503, 'Video storage is unavailable or not configured.');
  }
  return response.json();
}

function validBucket(bucket: any, isPublic: boolean) {
  return bucket?.public === isPublic &&
    Number(bucket.file_size_limit) > 0 && Number(bucket.file_size_limit) <= VIDEO_UPLOAD_LIMIT &&
    Array.isArray(bucket.allowed_mime_types) &&
    bucket.allowed_mime_types.length === 2 &&
    bucket.allowed_mime_types.includes('video/mp4') && bucket.allowed_mime_types.includes('video/webm');
}

export function validUploadSize(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 16 && value <= VIDEO_UPLOAD_LIMIT;
}

export function validVideoPrefix(bytes: Buffer, mime: UploadVideoMime) {
  if (mime === 'video/mp4') {
    return bytes.length >= 16 && bytes.toString('ascii', 4, 8) === 'ftyp' && bytes.readUInt32BE(0) >= 16;
  }
  return bytes.length >= 16 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) &&
    bytes.includes(Buffer.from([0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d]));
}

export async function authorizeVideoUpload(mime: unknown, size: unknown) {
  if ((mime !== 'video/mp4' && mime !== 'video/webm') || !validUploadSize(size)) {
    throw new StoreError(400, 'Choose an MP4 or WebM video no larger than 50 MiB.');
  }
  const config = configuration();
  const [staging, published] = await Promise.all(
    [config.staging, config.published].map(async bucket => checkedJson(await storage(config, '/bucket/' + bucket))),
  );
  if (!validBucket(staging, false) || !validBucket(published, true) ||
      size > Number(staging.file_size_limit) || size > Number(published.file_size_limit)) {
    throw new StoreError(503, 'Video buckets must have the documented privacy, MIME and size settings.');
  }
  const key = randomUUID() + (mime === 'video/mp4' ? '.mp4' : '.webm');
  const route = '/object/upload/sign/' + config.staging + '/' + key;
  const result = await checkedJson(await storage(config, route, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-upsert': 'false' }, body: '{}',
  }));
  const token = typeof result.url === 'string' ? new URL(result.url, config.base).searchParams.get('token') : null;
  if (!token) throw new StoreError(503, 'Video storage did not issue an upload token.');
  return { key, uploadUrl: config.base + route + '?token=' + encodeURIComponent(token) };
}

export async function finalizeVideoUpload(key: unknown, size: unknown) {
  if (typeof key !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(mp4|webm)$/.test(key) || !validUploadSize(size)) {
    throw new StoreError(400, 'Invalid video upload reference.');
  }
  const mime = uploadVideoMime(key)!;
  const config = configuration();
  const end = Math.min(size, 4096) - 1;
  const response = await storage(config, '/object/authenticated/' + config.staging + '/' + key, {
    headers: { Range: 'bytes=0-' + end },
  });
  if (response.status !== 206 ||
      response.headers.get('content-range') !== 'bytes 0-' + end + '/' + size ||
      response.headers.get('content-type')?.split(';')[0] !== mime ||
      Number(response.headers.get('content-length')) !== end + 1) {
    await response.body?.cancel();
    throw new StoreError(400, 'Uploaded video size or media type could not be verified.');
  }
  if (!validVideoPrefix(Buffer.from(await response.arrayBuffer()), mime)) {
    throw new StoreError(400, 'Uploaded file does not have a supported video signature.');
  }
  // Never overwrite a published object. The private source is retained until maintenance.
  const copy = await storage(config, '/object/copy', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucketId: config.staging, sourceKey: key, destinationBucket: config.published, destinationKey: key }),
  });
  if (!copy.ok) {
    await copy.body?.cancel();
    throw new StoreError(503, 'Video publication to storage failed. Retry with a new upload.');
  }
  await copy.body?.cancel();
  return { url: config.base + '/object/public/' + config.published + '/' + key, mime };
}
