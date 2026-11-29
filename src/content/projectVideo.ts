import type { ProjectItem } from './types';

type VideoFields = Pick<ProjectItem, 'videoUrl' | 'videoMimeType' | 'videoPoster' | 'videoCaptions'>;
const empty = (value: unknown) => value == null || (typeof value === 'string' && !value.trim());

export function isMediaUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value || value !== value.trim() || /[\s\\\u0000-\u001f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}

export function projectVideoError(project: VideoFields): string | undefined {
  if (empty(project.videoUrl)) {
    return [project.videoMimeType, project.videoPoster, project.videoCaptions].every(empty)
      ? undefined : 'Provide a video URL or remove its media settings.';
  }
  if (!isMediaUrl(project.videoUrl)) return 'Use a direct HTTPS video URL without credentials or spaces.';
  const extension = new URL(project.videoUrl).pathname.match(/\.(mp4|webm)$/i)?.[1].toLowerCase();
  if (!empty(project.videoMimeType) && !['video/mp4', 'video/webm'].includes(project.videoMimeType!)) return 'Video format must be MP4 or WebM.';
  if (!extension && empty(project.videoMimeType)) return 'Select MP4 or WebM when the video URL has no file extension.';
  if (extension && !empty(project.videoMimeType) && project.videoMimeType !== `video/${extension}`) return 'The video format must match its file extension.';
  for (const [label, value] of [['Poster', project.videoPoster], ['Captions', project.videoCaptions]]) {
    if (!empty(value) && !isMediaUrl(value)) return `${label} must use an HTTPS URL without credentials or spaces.`;
  }
  if (!empty(project.videoCaptions) && !new URL(project.videoCaptions!).pathname.toLowerCase().endsWith('.vtt')) return 'Captions must link to a WebVTT (.vtt) file.';
}

export function getProjectVideo(project: VideoFields) {
  if (empty(project.videoUrl) || projectVideoError(project)) return undefined;
  const url = project.videoUrl!;
  return {
    url,
    mime: project.videoMimeType || (new URL(url).pathname.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4'),
    poster: project.videoPoster?.trim() || undefined,
    captions: project.videoCaptions?.trim() || undefined,
  };
}
