import { managedAssetType } from './posterUpload';
import type { ProjectItem } from './types';

import { serverResourceUrl } from '../services/apiResponse';

export function isManagedVideo(value: unknown): value is string {
  return typeof value === 'string' && /^\/api\/portfolio\/video\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(mp4|webm)$/.test(value);
}

type VideoFields = Pick<ProjectItem, 'videoUrl' | 'videoMimeType' | 'videoPoster' | 'videoCaptions'>;
const empty = (value: unknown) => value == null || (typeof value === 'string' && !value.trim());

export function isMediaUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value || value !== value.trim() || /[\s\\\u0000-\u001f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}

// Only recognized file links on Google's exact Drive origin may become iframe URLs.
export function getDrivePreviewUrl(value: unknown): string | undefined {
  if (!isMediaUrl(value)) return undefined;
  const url = new URL(value);
  if (url.origin !== 'https://drive.google.com') return undefined;
  const file = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,200})(?:\/(?:view|preview))?\/?$/);
  const id = file?.[1] || (['/open', '/uc'].includes(url.pathname) ? url.searchParams.get('id') : null);
  if (!id || !/^[A-Za-z0-9_-]{10,200}$/.test(id)) return undefined;
  const preview = new URL('https://drive.google.com/file/d/' + id + '/preview');
  const resourceKey = url.searchParams.get('resourcekey');
  if (resourceKey) {
    if (!/^[A-Za-z0-9_-]{1,200}$/.test(resourceKey)) return undefined;
    preview.searchParams.set('resourcekey', resourceKey);
  }
  return preview.href;
}

function driveThumbnailUrl(preview: string, width: 480 | 640): string {
  const file = new URL(preview);
  const thumbnail = new URL('https://drive.google.com/thumbnail');
  thumbnail.searchParams.set('id', file.pathname.split('/')[3]);
  thumbnail.searchParams.set('sz', `w${width}`);
  const resourceKey = file.searchParams.get('resourcekey');
  if (resourceKey) thumbnail.searchParams.set('resourcekey', resourceKey);
  return thumbnail.href;
}

// Gallery images support public Drive files, direct HTTPS URLs and managed poster storage.
export function isGalleryPosterUrl(value: unknown): value is string {
  return managedAssetType(value) === 'poster' ||
    (isMediaUrl(value) && (new URL(value).hostname !== 'drive.google.com' || Boolean(getDrivePreviewUrl(value))));
}

// Use a parsed, validated image URL for the gallery; never interpret it as markup.
export function getGalleryPosterImageUrl(value: unknown): string | undefined {
  if (!isGalleryPosterUrl(value)) return undefined;
  if (managedAssetType(value) === 'poster') return serverResourceUrl(value);
  const preview = getDrivePreviewUrl(value);
  // Gallery cards render at about 300 CSS px; 480px retains useful high-DPI detail.
  return preview ? driveThumbnailUrl(preview, 480) : new URL(value).href;
}

// Drive sharing pages are HTML, not image bytes. Keep the saved URL unchanged
// so existing projects automatically benefit and admins can edit the original link.
export function getPosterImageUrl(value: unknown): string | undefined {
  if (typeof value === 'string' && managedAssetType(value) === 'poster') return serverResourceUrl(value);
  if (!isMediaUrl(value)) return undefined;
  const preview = getDrivePreviewUrl(value);
  return preview ? driveThumbnailUrl(preview, 640) : value;
}

export function projectVideoError(project: VideoFields): string | undefined {
  if (empty(project.videoUrl)) {
    return [project.videoMimeType, project.videoPoster, project.videoCaptions].every(empty)
      ? undefined : 'Provide a video URL or remove its media settings.';
  }
  if (!isMediaUrl(project.videoUrl) && !isManagedVideo(project.videoUrl)) return 'Use a direct HTTPS video URL without credentials or spaces.';
  if (!empty(project.videoPoster) && !isMediaUrl(project.videoPoster) && managedAssetType(project.videoPoster) !== 'poster') return 'Poster must use an HTTPS URL without credentials or spaces.';
  if (new URL(project.videoUrl, 'https://portfolio.invalid').hostname === 'drive.google.com') {
    if (!getDrivePreviewUrl(project.videoUrl)) return 'Use a Google Drive file sharing link, not a folder or other Drive page.';
    if (![project.videoMimeType, project.videoCaptions].every(empty)) return 'Google Drive manages its own video format and captions. Remove custom format and captions.';
    return undefined;
  }
  const extension = new URL(project.videoUrl, 'https://portfolio.invalid').pathname.match(/\.(mp4|webm)$/i)?.[1].toLowerCase();
  if (!empty(project.videoMimeType) && !['video/mp4', 'video/webm'].includes(project.videoMimeType!)) return 'Video format must be MP4 or WebM.';
  if (!extension && empty(project.videoMimeType)) return 'Select MP4 or WebM when the video URL has no file extension.';
  if (extension && !empty(project.videoMimeType) && project.videoMimeType !== `video/${extension}`) return 'The video format must match its file extension.';
  if (!empty(project.videoCaptions) && !isMediaUrl(project.videoCaptions)) return 'Captions must use an HTTPS URL without credentials or spaces.';
  if (!empty(project.videoCaptions) && !new URL(project.videoCaptions!).pathname.toLowerCase().endsWith('.vtt')) return 'Captions must link to a WebVTT (.vtt) file.';
}

export function getProjectVideo(project: VideoFields) {
  if (empty(project.videoUrl) || projectVideoError(project)) return undefined;
  const url = project.videoUrl!;
  const drivePreview = getDrivePreviewUrl(url);
  const extension = new URL(url, 'https://portfolio.invalid').pathname.match(/\.(mp4|webm)$/i)?.[1].toLowerCase();
  return {
    url: isManagedVideo(url) ? serverResourceUrl(url) : url,
    drivePreview,
    mime: drivePreview ? undefined : (project.videoMimeType || (extension ? `video/${extension}` : undefined)),
    poster: getPosterImageUrl(project.videoPoster?.trim()),
    captions: project.videoCaptions?.trim() || undefined,
  };
}
