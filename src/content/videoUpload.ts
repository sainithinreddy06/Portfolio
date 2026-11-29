export const VIDEO_UPLOAD_LIMIT = 25 * 1024 * 1024;
export type UploadVideoMime = 'video/mp4' | 'video/webm';

export function uploadVideoMime(name: string): UploadVideoMime | undefined {
  if (/\.mp4$/i.test(name)) return 'video/mp4';
  if (/\.webm$/i.test(name)) return 'video/webm';
}
