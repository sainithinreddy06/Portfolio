import { validStorageOrigin, StoreError } from './portfolioStore';

export function getStorageProviderStatus(): 'supabase' | 'repository_static' {
  return process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? 'supabase' : 'repository_static';
}

export const privateAssetBucket = () => process.env.SUPABASE_PRIVATE_ASSET_BUCKET || process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-private-assets';

async function assetStorage(route: string, init: RequestInit = {}) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const role = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !role || !validStorageOrigin(url)) throw new StoreError(503, 'Asset storage configuration is invalid.');
  try {
    const result = await fetch(url + '/storage/v1' + route, {
      ...init, headers: { ...init.headers, Authorization: 'Bearer ' + role, apikey: role },
      redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) { await result.body?.cancel(); throw new Error(); }
    return result;
  } catch {
    throw new StoreError(503, 'Asset storage is unavailable.');
  }
}

export async function signStorageRead(bucket: string, key: string) {
  const route = '/object/sign/' + encodeURIComponent(bucket) + '/' + key;
  const response = await assetStorage(route, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 120 }),
  });
  const { signedURL } = await response.json();
  const origin = new URL(process.env.SUPABASE_URL!).origin;
  const signed = new URL(signedURL, origin);
  if (signed.origin !== origin || signed.pathname !== route || !signed.searchParams.get('token')) {
    throw new StoreError(503, 'Asset playback is unavailable.');
  }
  return origin + '/storage/v1' + route + signed.search;
}

// Store immutable server-generated keys. Issuing a read URL is a separate publication decision.
export async function uploadAssetToStorage(buffer: Buffer, key: string, mime: string): Promise<string | undefined> {
  if (!process.env.SUPABASE_URL && !process.env.SUPABASE_SERVICE_ROLE_KEY) return undefined;
  const bucket = encodeURIComponent(privateAssetBucket());
  const metadata = await (await assetStorage('/bucket/' + bucket)).json();
  if (metadata.public !== false) throw new StoreError(503, 'A private portfolio asset bucket is required.');
  const result = await assetStorage('/object/' + bucket + '/' + key, {
    method: 'POST', headers: { 'Content-Type': mime }, body: new Uint8Array(buffer),
  });
  await result.body?.cancel();
  return '/api/portfolio/asset/' + key;
}
