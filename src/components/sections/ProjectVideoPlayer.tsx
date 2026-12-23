import React, { useEffect, useRef, useState } from 'react';
import { Captions, Maximize, Minimize, Pause, PictureInPicture2, Play, RotateCcw, Settings2, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import type { ProjectItem } from '../../content/types';
import { getProjectVideo } from '../../content/projectVideo';

let activeVideo: HTMLVideoElement | null = null;
let closeActiveDrive: (() => void) | undefined;
type Media = NonNullable<ReturnType<typeof getProjectVideo>>;
const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const buttonClass = 'inline-flex h-11 min-w-11 items-center justify-center rounded-md text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white';

function timeLabel(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00';
  const value = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor(value / 60) % 60;
  return `${hours ? hours + ':' : ''}${hours ? String(minutes).padStart(2, '0') : minutes}:${String(value % 60).padStart(2, '0')}`;
}

function PosterArtwork({ project, poster, failed, onLoad, onError }: { project: ProjectItem; poster?: string; failed: boolean; onLoad: () => void; onError: () => void }) {
  return poster && !failed ? <img src={poster} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
    onLoad={onLoad} onError={onError} className="absolute inset-0 h-full w-full object-cover" /> :
    <span className="absolute inset-0 flex flex-col justify-center gap-1 overflow-hidden px-4 pb-10 sm:px-6">
      <span className="line-clamp-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-primary)] opacity-70">{project.category || 'Project demonstration'}</span>
      <span className="line-clamp-2 break-words text-base font-bold leading-tight sm:text-2xl">{project.name || 'Untitled project'}</span>
      {project.tagline && <span className="line-clamp-2 break-words text-[11px] leading-snug text-[var(--text-primary)] opacity-70 sm:text-sm">{project.tagline}</span>}
    </span>;
}

function ProjectVideoPoster({ project, poster, onPlay, showPosterStatus }: { project: ProjectItem; poster?: string; onPlay: () => void; showPosterStatus?: boolean }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  return <>
    <button type="button" onClick={onPlay} aria-label={`Play demonstration of ${project.name}`}
      className="group/poster relative block aspect-video w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-left text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]">
      <span className="absolute inset-0 overflow-hidden rounded-md bg-[var(--surface-card)] transition-[inset] duration-200 ease-out group-hover/poster:inset-2 group-focus-visible/poster:inset-2 motion-reduce:transition-none">
        <PosterArtwork project={project} poster={poster} failed={status === 'failed'} onLoad={() => setStatus('loaded')} onError={() => setStatus('failed')} />
      </span>
      <span className="absolute bottom-3 left-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-black/15 bg-white px-3 text-xs font-medium text-black sm:left-6">
        <Play aria-hidden="true" className="h-4 w-4 shrink-0" /> Play demo
      </span>
      {poster && status === 'loaded' && project.tagline && (
        <span className="absolute inset-x-4 top-4 w-fit max-w-[calc(100%-2rem)] truncate rounded bg-[var(--surface-card)] px-2 py-1 text-xs opacity-0 transition-opacity duration-200 group-hover/poster:opacity-100 group-focus-visible/poster:opacity-100 motion-reduce:transition-none">
          {project.tagline}
        </span>
      )}
    </button>
    {showPosterStatus && poster && <p role="status" className={`mt-2 text-xs ${status === 'failed' ? 'text-[var(--color-danger)]' : 'text-[var(--text-secondary)]'}`}>
      {status === 'failed' ? 'Custom poster could not load. The built-in cover is shown instead.' : status === 'loaded' ? 'Custom poster loaded successfully.' : 'Checking custom poster image…'}
    </p>}
  </>;
}

function DriveProjectVideo({ media, project, showPosterStatus }: { media: Media; project: ProjectItem; showPosterStatus?: boolean }) {
  const [opened, setOpened] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const close = useRef(() => setOpened(false));
  const shell = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => () => { if (closeActiveDrive === close.current) closeActiveDrive = undefined; }, []);
  useEffect(() => {
    if (!opened && restoreFocus.current) {
      shell.current?.querySelector<HTMLButtonElement>('button[aria-label^="Play demonstration"]')?.focus();
      restoreFocus.current = false;
    }
  }, [opened]);
  useEffect(() => { if (opened) closeButton.current?.focus(); }, [opened]);
  return <div ref={shell} className="mx-auto w-full max-w-[1024px] space-y-2">
    {opened ? <>
      <iframe src={media.drivePreview} title={`Demonstration of ${project.name} (Google Drive)`}
        allowFullScreen allow="fullscreen; autoplay; encrypted-media" sandbox="allow-scripts allow-same-origin allow-presentation"
        referrerPolicy="no-referrer" className="block aspect-video w-full rounded-lg border-0 bg-black" />
      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
        <button ref={closeButton} type="button" className="min-h-11 underline" onClick={() => { restoreFocus.current = true; close.current(); if (closeActiveDrive === close.current) closeActiveDrive = undefined; }}>Close video</button>
          <span>Drive controls playback; you may need to press play in its preview.</span>
          <a href={media.drivePreview?.replace(/\/preview(?=\?|$)/, '/view')} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">Open in Google Drive</a>
      </div>
    </> : <div className="project-video-preview mx-auto max-w-[480px]"><ProjectVideoPoster key={media.poster || ''} project={project} poster={media.poster && new URL(media.poster, 'https://portfolio.invalid').hostname === 'drive.google.com' && !showPosterStatus ? undefined : media.poster} showPosterStatus={showPosterStatus} onPlay={() => {
      activeVideo?.pause();
      if (closeActiveDrive !== close.current) closeActiveDrive?.();
      closeActiveDrive = close.current;
      setOpened(true);
    }} /><p className="mt-2 text-xs text-[var(--text-secondary)]">Playing this video loads Google Drive, which may process your IP address and browser data. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Google privacy policy</a>.</p></div>}
  </div>;
}

function DirectProjectVideo({ media, project, showPosterStatus }: { media: Media; project: ProjectItem; showPosterStatus?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideAfter = useRef(0);
  const wasOpened = useRef(false);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [nativeControls, setNativeControls] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px), (pointer: coarse)').matches);
  const [loading, setLoading] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [error, setError] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [visible, setVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captionsOn, setCaptionsOn] = useState(Boolean(media.captions));
  const [resolution, setResolution] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [preview, setPreview] = useState<{ time: number; left: number } | null>(null);
  const [posterFailed, setPosterFailed] = useState(false);
  const [featureError, setFeatureError] = useState('');
  const canPip = typeof document !== 'undefined' && Boolean(document.pictureInPictureEnabled);
  const canFullscreen = typeof document !== 'undefined' && (document.fullscreenEnabled || (typeof HTMLVideoElement !== 'undefined' && 'webkitEnterFullscreen' in HTMLVideoElement.prototype));

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px), (pointer: coarse)');
    const update = () => { setNativeControls(query.matches); setSettingsOpen(false); };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === shellRef.current);
    const enterNativeFullscreen = () => setFullscreen(true);
    const exitNativeFullscreen = () => setFullscreen(false);
    document.addEventListener('fullscreenchange', syncFullscreen);
    video?.addEventListener('webkitbeginfullscreen', enterNativeFullscreen);
    video?.addEventListener('webkitendfullscreen', exitNativeFullscreen);
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = null;
      video?.pause();
      if (activeVideo === video) activeVideo = null;
      document.removeEventListener('fullscreenchange', syncFullscreen);
      video?.removeEventListener('webkitbeginfullscreen', enterNativeFullscreen);
      video?.removeEventListener('webkitendfullscreen', exitNativeFullscreen);
    };
  }, []);
  useEffect(() => {
    if (opened) { wasOpened.current = true; shellRef.current?.focus(); }
    else if (wasOpened.current) shellRef.current?.querySelector<HTMLButtonElement>('button[aria-label^="Play demonstration"]')?.focus();
  }, [opened]);

  function reveal() {
    if (!visible) setVisible(true);
    hideAfter.current = performance.now() + 3000;
    if (hideTimer.current !== null) return;
    function hideWhenIdle() {
      const remaining = hideAfter.current - performance.now();
      if (remaining > 0) {
        hideTimer.current = setTimeout(hideWhenIdle, remaining);
        return;
      }
      hideTimer.current = null;
      if (videoRef.current && !videoRef.current.paused && !controlsRef.current?.contains(document.activeElement)) setVisible(false);
    }
    hideTimer.current = setTimeout(hideWhenIdle, 3000);
  }

  function play() {
    const video = videoRef.current;
    if (!video) return;
    closeActiveDrive?.();
    closeActiveDrive = undefined;
    if (activeVideo && activeVideo !== video) activeVideo.pause();
    setOpened(true);
    setError(false);
    setBlocked(false);
    setLoading(true);
    reveal();
    // Keep play() inside the original click's activation, before React renders the open state.
    void video.play().catch(() => { setLoading(false); setBlocked(true); reveal(); });
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) play();
    else video.pause();
  }

  function skip(delta: number) {
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration)) video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta));
    reveal();
  }

  function toggleCaptions() {
    const track = videoRef.current?.textTracks[0];
    if (!track) return;
    track.mode = track.mode === 'showing' ? 'disabled' : 'showing';
    setCaptionsOn(track.mode === 'showing');
    reveal();
  }

  async function toggleFullscreen() {
    const shell = shellRef.current;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!shell || !video) return;
    setFeatureError('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled && shell.requestFullscreen) await shell.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else await shell.requestFullscreen();
    } catch {
      try { if (video.webkitEnterFullscreen && !document.fullscreenElement) video.webkitEnterFullscreen();
        else setFeatureError('Fullscreen is unavailable in this browser.'); }
      catch { setFeatureError('Fullscreen is unavailable in this browser.'); }
    }
    reveal();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (event.key === 'Escape') {
      if (settingsOpen) setSettingsOpen(false);
      else if (document.fullscreenElement) void document.exitFullscreen().catch(() => setFeatureError('Fullscreen is unavailable in this browser.'));
      else if (opened) close();
      event.preventDefault();
      return;
    }
    if (!opened || (nativeControls && target === videoRef.current) || /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(target.tagName) || target.isContentEditable || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'k') togglePlay();
    else if (key === 'arrowleft' || key === 'j') skip(-10);
    else if (key === 'arrowright' || key === 'l') skip(10);
    else if (key === 'arrowup' || key === 'arrowdown') { videoRef.current!.volume = Math.max(0, Math.min(1, videoRef.current!.volume + (key === 'arrowup' ? 0.05 : -0.05))); }
    else if (key === 'm') videoRef.current!.muted = !videoRef.current!.muted;
    else if (key === 'f') void toggleFullscreen();
    else if (key === 'c' && media.captions) toggleCaptions();
    else return;
    event.preventDefault();
  }

  function close() {
    videoRef.current?.pause();
    setOpened(false);
    setHasFrame(false);
    setSettingsOpen(false);
    setLoading(false);
    setBlocked(false);
    setVisible(true);
  }

  function showPreview(event: React.PointerEvent<HTMLInputElement>) {
    if (!duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const left = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    setPreview({ time: duration * left / rect.width, left: Math.max(24, Math.min(rect.width - 24, left)) });
    reveal();
  }

  const controlsShown = visible || !playing || loading || error || blocked || settingsOpen;
  const playedPercent = duration ? currentTime / duration * 100 : 0;
  const bufferedPercent = duration ? buffered / duration * 100 : 0;
  return <div className="mx-auto w-full max-w-[1024px]">
    <div ref={shellRef} tabIndex={opened ? 0 : -1} onKeyDown={onKeyDown} onPointerMove={() => { if (opened && !nativeControls) reveal(); }}
      onPointerDown={event => { if (!nativeControls && opened && playing && (event.target === event.currentTarget || event.target === videoRef.current)) setVisible(value => !value); }}
      className={`relative mx-auto w-full overflow-hidden rounded-lg bg-black text-white ${opened ? '' : 'project-video-preview max-w-[480px]'}`}>
      <div className="relative aspect-video w-full overflow-hidden">
      <video ref={videoRef} playsInline controls={opened && nativeControls} preload="none" aria-label={`Demonstration of ${project.name}`}
        crossOrigin={media.captions ? 'anonymous' : undefined}
        className="absolute inset-0 h-full w-full object-contain"
        onLoadedMetadata={event => { const video = event.currentTarget; setDuration(Number.isFinite(video.duration) ? video.duration : 0); setResolution(video.videoHeight ? `${video.videoWidth} × ${video.videoHeight}` : ''); }}
        onDurationChange={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
        onProgress={event => { const video = event.currentTarget; if (video.buffered.length) setBuffered(video.buffered.end(video.buffered.length - 1)); }}
        onPlay={event => { closeActiveDrive?.(); closeActiveDrive = undefined; if (activeVideo && activeVideo !== event.currentTarget) activeVideo.pause(); activeVideo = event.currentTarget; setBlocked(false); setPlaying(true); }}
        onPlaying={() => { setPlaying(true); setLoading(false); setHasFrame(true); reveal(); }}
        onPause={() => { setPlaying(false); setLoading(false); setVisible(true); }}
        onWaiting={() => setLoading(true)} onStalled={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onSeeking={() => setLoading(true)} onSeeked={() => setLoading(false)}
        onEnded={() => { setPlaying(false); setLoading(false); setVisible(true); }}
        onVolumeChange={event => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }}
        onRateChange={event => setSpeed(event.currentTarget.playbackRate)}
        onError={() => { setError(true); setLoading(false); setVisible(true); }}>
        <source src={media.url} type={media.mime} />
        {media.captions && <track kind="captions" src={media.captions} srcLang="en" label="English" default />}
        Your browser does not support HTML5 video.
      </video>
      {!opened && <div className="absolute inset-0"><ProjectVideoPoster key={media.poster || ''} project={project} poster={media.poster} showPosterStatus={showPosterStatus} onPlay={play} /></div>}
      {opened && !nativeControls && !hasFrame && !error && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[var(--surface-elevated)] text-[var(--text-primary)]">
        <PosterArtwork project={project} poster={media.poster} failed={posterFailed} onLoad={() => {}} onError={() => setPosterFailed(true)} />
      </div>}
      {opened && loading && !error && <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="rounded bg-black/80 px-3 py-2 text-sm">Loading video…</span></div>}
      {opened && (error || blocked) && <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 p-4 text-center text-sm">
        <p>{error ? 'Video unavailable or unsupported. Check the source and connection.' : 'Playback was blocked. Press play to continue.'}</p>
        <button type="button" className={`${buttonClass} gap-2 px-3`} onClick={() => { if (error) videoRef.current?.load(); play(); }}><RotateCcw aria-hidden="true" className="h-5 w-5" /> Retry</button>
      </div>}
      {opened && !nativeControls && !playing && !loading && !error && !blocked && <button type="button" onClick={togglePlay} aria-label={currentTime >= duration && duration ? 'Replay video' : 'Play video'}
        className="absolute left-1/2 top-1/2 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/85 text-white focus-visible:outline-2 focus-visible:outline-white">
        {currentTime >= duration && duration ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>}
      {opened && !nativeControls && playing && controlsShown && <div className="absolute left-1/2 top-1/3 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 sm:hidden">
        <button type="button" className={`${buttonClass} bg-black/80`} aria-label="Rewind 10 seconds" onClick={() => skip(-10)}><SkipBack aria-hidden="true" className="h-5 w-5" /></button>
        <button type="button" className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-black/85 focus-visible:outline-2 focus-visible:outline-white" aria-label="Pause video" onClick={togglePlay}><Pause aria-hidden="true" /></button>
        <button type="button" className={`${buttonClass} bg-black/80`} aria-label="Forward 10 seconds" onClick={() => skip(10)}><SkipForward aria-hidden="true" className="h-5 w-5" /></button>
      </div>}
      </div>
      {opened && nativeControls && <button type="button" className={`${buttonClass} absolute right-2 top-2 z-10 bg-black/60`} aria-label="Close video" onClick={close}><X aria-hidden="true" className="h-5 w-5" /></button>}
      {opened && !nativeControls && <div ref={controlsRef} onFocus={reveal} onBlur={() => reveal()} onPointerEnter={reveal}
        className={`project-video-controls absolute inset-x-0 bottom-0 px-3 pb-2 pt-5 transition-opacity ${controlsShown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <div className="relative px-1">
          {preview && <span className="pointer-events-none absolute bottom-10 z-10 -translate-x-1/2 rounded bg-black px-2 py-1 text-xs" style={{ left: preview.left }}>{timeLabel(preview.time)}</span>}
          <input type="range" min="0" max={duration || 1} step="0.1" value={Math.min(currentTime, duration || 1)}
            aria-label="Seek video" aria-valuetext={`${timeLabel(currentTime)} of ${timeLabel(duration)}`}
            onPointerMove={showPreview} onPointerLeave={() => setPreview(null)}
            onChange={event => { if (videoRef.current) videoRef.current.currentTime = Number(event.currentTarget.value); reveal(); }}
            className="project-video-seek h-11 w-full cursor-pointer"
            style={{ background: `linear-gradient(to right, #fff ${playedPercent}%, rgba(255,255,255,.55) ${playedPercent}% ${bufferedPercent}%, rgba(255,255,255,.28) ${bufferedPercent}%) center / 100% 6px no-repeat` }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <div className="flex min-w-0 items-center gap-0 sm:gap-1">
            <button type="button" className={`${buttonClass} max-sm:hidden`} aria-label={playing ? 'Pause video' : 'Play video'} onClick={togglePlay}>{playing ? <Pause aria-hidden="true" className="h-5 w-5" /> : <Play aria-hidden="true" className="h-5 w-5" />}</button>
            <button type="button" className={`${buttonClass} max-sm:hidden`} aria-label="Rewind 10 seconds" onClick={() => skip(-10)}><SkipBack aria-hidden="true" className="h-5 w-5" /></button>
            <button type="button" className={`${buttonClass} max-sm:hidden`} aria-label="Forward 10 seconds" onClick={() => skip(10)}><SkipForward aria-hidden="true" className="h-5 w-5" /></button>
            <button type="button" className={`${buttonClass} max-sm:hidden`} aria-label={muted ? 'Unmute video' : 'Mute video'} aria-pressed={muted} onClick={() => { if (videoRef.current) videoRef.current.muted = !videoRef.current.muted; }}>{muted ? <VolumeX aria-hidden="true" className="h-5 w-5" /> : <Volume2 aria-hidden="true" className="h-5 w-5" />}</button>
            <input type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} aria-label="Volume" aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)} percent`}
              onChange={event => { if (videoRef.current) { videoRef.current.volume = Number(event.currentTarget.value); videoRef.current.muted = false; } }} className="hidden w-16 cursor-pointer accent-white sm:block [@media(pointer:coarse)]:hidden" />
            <span className="whitespace-nowrap px-1 font-mono text-[11px] sm:text-xs">{timeLabel(currentTime)} / {timeLabel(duration)}</span>
          </div>
          <span className="hidden min-w-0 flex-1 truncate px-2 text-center text-xs md:block" title={project.name}>{project.name}</span>
          <div className="flex items-center gap-0 sm:gap-1">
            {media.captions && <button type="button" className={`${buttonClass} max-sm:hidden`} aria-label={captionsOn ? 'Turn captions off' : 'Turn captions on'} aria-pressed={captionsOn} onClick={toggleCaptions}><Captions aria-hidden="true" className="h-5 w-5" /></button>}
            {canPip && <button type="button" className={`${buttonClass} max-sm:hidden`} aria-label="Picture in picture" onClick={() => { void videoRef.current?.requestPictureInPicture?.().catch(() => setFeatureError('Picture in picture is unavailable.')); }}><PictureInPicture2 aria-hidden="true" className="h-5 w-5" /></button>}
            <button type="button" className={buttonClass} aria-label="Player settings" aria-expanded={settingsOpen} onClick={() => { setSettingsOpen(!settingsOpen); reveal(); }}><Settings2 aria-hidden="true" className="h-5 w-5" /></button>
            {canFullscreen && <button type="button" className={buttonClass} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize aria-hidden="true" className="h-5 w-5" /> : <Maximize aria-hidden="true" className="h-5 w-5" />}</button>}
            <button type="button" className={buttonClass} aria-label="Close video" onClick={close}><X aria-hidden="true" className="h-5 w-5" /></button>
          </div>
        </div>
      </div>}
    {opened && !nativeControls && settingsOpen && <div className="absolute bottom-28 right-2 z-10 max-h-[60%] w-[calc(100%-1rem)] max-w-xs overflow-y-auto rounded-md border border-white/30 bg-black/90 p-3 text-sm text-white" onPointerEnter={reveal}
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); setSettingsOpen(false); controlsRef.current?.querySelector<HTMLButtonElement>('button[aria-label="Player settings"]')?.focus(); } }}>
          <label className="flex items-center justify-between gap-3">Speed
            <select value={speed} aria-label="Playback speed" onChange={event => { if (videoRef.current) videoRef.current.playbackRate = Number(event.currentTarget.value); reveal(); }} className="rounded bg-black p-2 text-white">
              {speeds.map(value => <option key={value} value={value}>{value}×</option>)}
            </select>
          </label>
          {resolution && <p className="mt-2 text-xs text-white/80">Source: {resolution}</p>}
          {media.captions && <button type="button" className="mt-2 min-h-11 w-full text-left sm:hidden" onClick={toggleCaptions}>{captionsOn ? 'Turn captions off' : 'Turn captions on'}</button>}
          <button type="button" className="min-h-11 w-full text-left sm:hidden" onClick={() => { if (videoRef.current) videoRef.current.muted = !videoRef.current.muted; }}>{muted ? 'Unmute' : 'Mute'}</button>
          {canPip && <button type="button" className="min-h-11 w-full text-left sm:hidden" onClick={() => { void videoRef.current?.requestPictureInPicture?.().catch(() => setFeatureError('Picture in picture is unavailable.')); }}>Picture in picture</button>}
    </div>}
    </div>
    {featureError && <p role="status" className="mt-2 text-xs text-[var(--color-danger)]">{featureError}</p>}
    {opened && <p role="status" className="sr-only">{error ? 'Video unavailable.' : blocked ? 'Playback blocked.' : loading ? 'Loading video.' : playing ? 'Playing video.' : 'Video paused.'}</p>}
  </div>;
}

export function ProjectVideo({ project, showPosterStatus }: { project: ProjectItem; showPosterStatus?: boolean }) {
  const media = getProjectVideo(project);
  if (!media) return null;
  return media.drivePreview ? <DriveProjectVideo media={media} project={project} showPosterStatus={showPosterStatus} /> :
    <DirectProjectVideo media={media} project={project} showPosterStatus={showPosterStatus} />;
}
