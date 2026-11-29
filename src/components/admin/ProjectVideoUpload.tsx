import React, { useEffect, useRef, useState } from 'react';
import { VIDEO_UPLOAD_LIMIT, uploadVideoMime, type UploadVideoMime } from '../../content/videoUpload';

interface Props {
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
  onUploaded: (url: string, mime: UploadVideoMime) => void;
  onBusy: (busy: boolean) => void;
  currentUrl?: string;
}

export function ProjectVideoUpload({ authFetch, onUploaded, onBusy, currentUrl }: Props) {
  const active = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => { active.current?.abort(); }, []);

  async function upload(file?: File) {
    if (!file || active.current) return;
    setError('');
    setStatus('');
    const mime = uploadVideoMime(file.name);
    if (!mime || (file.type && file.type !== mime) || file.size < 16 || file.size > VIDEO_UPLOAD_LIMIT) {
      setError('Choose an MP4 or WebM video no larger than 25 MiB.');
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    onBusy(true);
    setProgress(0);
    const request = (route: string, body: object) => authFetch(route, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: controller.signal,
    });
    try {
      setStatus('Authorizing upload…');
      const { key, uploadUrl } = await (await request('/api/admin/project-video/authorize', { mime, size: file.size })).json();
      controller.signal.throwIfAborted();
      if (typeof key !== 'string' || typeof uploadUrl !== 'string' || new URL(uploadUrl).protocol !== 'https:') {
        throw new Error('Invalid upload authorization.');
      }
      setStatus('Uploading video…');
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const abort = () => xhr.abort();
        controller.signal.addEventListener('abort', abort, { once: true });
        xhr.onloadend = () => controller.signal.removeEventListener('abort', abort);
        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', mime);
        xhr.setRequestHeader('x-upsert', 'false');
        xhr.timeout = 300000;
        xhr.upload.onprogress = event => {
          if (event.lengthComputable) setProgress(Math.round(event.loaded * 100 / event.total));
        };
        xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error('Storage rejected the upload.'));
        xhr.onerror = () => reject(new Error('Video upload failed. Check your connection.'));
        xhr.ontimeout = () => reject(new Error('Video upload timed out.'));
        xhr.onabort = () => reject(new Error('Upload cancelled.'));
        xhr.send(file);
      });
      controller.signal.throwIfAborted();
      setProgress(100);
      setStatus('Verifying video…');
      const result = await (await request('/api/admin/project-video/finalize', { key, size: file.size })).json();
      controller.signal.throwIfAborted();
      if (typeof result.url !== 'string' || result.mime !== mime) throw new Error('Invalid video response.');
      onUploaded(result.url, mime);
      setStatus('Video ready. Preview it and save the project to publish the association.');
    } catch (err) {
      setStatus('');
      setError(controller.signal.aborted ? 'Upload cancelled.' : err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      active.current = null;
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (!busy) void upload(event.dataTransfer.files[0]); }}
        className="block border border-dashed border-[var(--border-subtle)] rounded-lg p-4 text-xs text-[var(--text-primary)]">
        Choose or drop an MP4 or WebM video (max 25 MiB)
        <input type="file" accept=".mp4,.webm,video/mp4,video/webm" disabled={busy}
          className="block mt-3 w-full" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void upload(file); }} />
      </label>
      {busy && <div className="space-y-2">
        <progress aria-label="Video upload progress" max={100} value={progress} className="w-full" />
        <button type="button" onClick={() => active.current?.abort()} className="underline text-xs">Cancel upload</button>
      </div>}
      {status && <p role="status" className="text-xs">{status} {busy ? progress + '%' : ''}</p>}
      {error && <p role="alert" className="text-xs text-[var(--color-danger)]">{error}</p>}
      {currentUrl && <p className="text-xs text-[var(--text-secondary)]">A video is selected. Upload another file to replace it in this draft.</p>}
    </div>
  );
}
