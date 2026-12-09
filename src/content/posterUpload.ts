export const POSTER_UPLOAD_LIMIT = 5 * 1024 * 1024;
export const POSTER_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function managedAssetType(path: unknown) {
  if (typeof path !== 'string') return undefined;
  const key = path.match(/^\/api\/portfolio\/asset\/([a-zA-Z0-9.-]+)$/)?.[1];
  if (!key) return undefined;
  if (/^poster-[0-9a-f-]{36}\.(png|jpg|webp)$/.test(key)) return 'poster';
  if (/^resume-v-[0-9]+-[a-f0-9]{6}\.pdf$/.test(key)) return 'resume';
  if (/^photo-[0-9]+-[a-f0-9]{6}\.(png|jpg|webp)$/.test(key)) return 'photo';
  return undefined;
}
