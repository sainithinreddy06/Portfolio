import { managedAssetType } from '../../content/posterUpload';
import React, { useState } from 'react';
import { ProjectItem } from '../../content/types';
import { getDrivePreviewUrl, getProjectVideo, projectVideoError, isGalleryPosterUrl, getGalleryPosterImageUrl } from '../../content/projectVideo';
import { POSTER_UPLOAD_LIMIT, POSTER_MIME_TYPES } from '../../content/posterUpload';
import { ProjectPreview } from './ProjectPreview';
import { ProjectVideoUpload } from './ProjectVideoUpload';
import { ProjectConfirmation } from './ProjectConfirmation';
import { Eye, Plus, Save, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';

interface ProjectFormProps {
  initialProject?: ProjectItem;
  mode: 'add' | 'edit';
  onSave: (project: ProjectItem) => Promise<boolean>;
  onCancel: () => void;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({
  initialProject,
  mode,
  onSave,
  onCancel,
  authFetch,
}) => {
  const [draft, setDraft] = useState<Partial<ProjectItem>>(() => {
    if (initialProject) {
      return { ...initialProject };
    }
    return {
      id: '',
      name: '',
      tagline: '',
      category: 'AI / ML',
      status: 'Prototype',
      description: '',
      summary: '',
      stack: [],
      features: [],
      githubUrl: '',
      liveUrl: '',
      caseStudySlug: '',
      achievementBadge: '',
      hasArchitecture: false,
    };
  });

  const [techInput, setTechInput] = useState<string>(
    initialProject?.stack ? initialProject.stack.join(', ') : ''
  );
  const [featuresInput, setFeaturesInput] = useState<string>(
    initialProject?.features ? initialProject.features.map((f) => f.name).join('\n') : ''
  );
  const [showOptionalFields, setShowOptionalFields] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const hasVideo = Boolean(getProjectVideo(draft));
  const [videoAvailable, setVideoAvailable] = useState<boolean>(hasVideo);
  const [videoSource, setVideoSource] = useState<'upload' | 'url'>(initialProject?.videoUrl && !initialProject.videoUrl.startsWith('/api/portfolio/video/') ? 'url' : 'upload');
  const [uploading, setUploading] = useState(false);
  const [posterTarget, setPosterUploading] = useState<'videoPoster' | 'galleryPoster' | null>(null);
  const posterUploading = posterTarget !== null;
  const [posterUploadError, setPosterUploadError] = useState('');
  const driveLink = Boolean(getDrivePreviewUrl(draft.videoUrl));
  const galleryPreview = getGalleryPosterImageUrl(draft.galleryPoster);

  const uploadPoster = async (field: 'videoPoster' | 'galleryPoster', file?: File) => {
    if (!file || posterUploading || uploading || saving) return;
    setPosterUploadError('');
    if (!POSTER_MIME_TYPES.some(mime => mime === file.type) || file.size > POSTER_UPLOAD_LIMIT || file.size === 0) {
      setPosterUploadError('Choose a JPG, PNG or WebP image up to 5 MiB.');
      return;
    }
    setPosterUploading(field);
    try {
      const response = await authFetch('/api/admin/project-poster', {
        method: 'POST', headers: { 'Content-Type': file.type }, body: file,
      });
      const { url } = await response.json();
      if (managedAssetType(url) !== 'poster') throw new Error('Invalid poster upload response.');
      setDraft(prev => ({ ...prev, [field]: url }));
    } catch (error) {
      setPosterUploadError(error instanceof Error ? error.message : 'Poster upload failed.');
    } finally {
      setPosterUploading(null);
    }
  };

  const handleTechChange = (val: string) => {
    setTechInput(val);
    const parsed = val
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    setDraft((prev) => ({ ...prev, stack: parsed }));
  };

  const handleFeaturesChange = (val: string) => {
    setFeaturesInput(val);
    const items = val
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
      .map((name) => ({ name, status: 'Implemented' as const }));
    setDraft((prev) => ({ ...prev, features: items }));
  };

  const handleOpenConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || posterUploading || saving) return;
    setValidationError('');

    if (!draft.name?.trim()) {
      setValidationError('Project name is required.');
      return;
    }
    if (!draft.description?.trim()) {
      setValidationError('Project description is required.');
      return;
    }

    if (videoAvailable && !getProjectVideo(draft)) {
      setValidationError(projectVideoError(draft) || 'Provide a valid video URL or select No.');
      return;
    }

    if (draft.galleryPoster?.trim() && !isGalleryPosterUrl(draft.galleryPoster.trim())) {
      setValidationError('Gallery poster must be a public Google Drive file link, a direct HTTPS image URL or an uploaded image.');
      return;
    }

    const finalId =
      draft.id ||
      draft.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    const finalProject: ProjectItem = {
      ...draft,
      id: finalId,
      name: draft.name.trim(),
      tagline: draft.tagline?.trim() || `${draft.name.trim()} System Architecture`,
      category: draft.category?.trim() || 'AI / ML',
      status: draft.status || 'Prototype',
      description: draft.description.trim(),
      summary: draft.summary?.trim() || draft.description.trim().slice(0, 180),
      stack: draft.stack || [],
      features: draft.features || [],
      githubUrl: draft.githubUrl?.trim() || undefined,
      liveUrl: draft.liveUrl?.trim() || undefined,
      caseStudySlug: draft.caseStudySlug?.trim() || undefined,
      achievementBadge: draft.achievementBadge?.trim() || undefined,
      hasArchitecture: Boolean(draft.hasArchitecture),
      source: 'manual',
      galleryPoster: draft.galleryPoster?.trim() || undefined,
      // Video fields — only include when video is available and valid
      videoUrl: videoAvailable && draft.videoUrl?.trim() ? draft.videoUrl.trim() : undefined,
      videoMimeType: videoAvailable && draft.videoUrl?.trim() ? (getProjectVideo(draft)?.mime as ProjectItem['videoMimeType']) : undefined,
      videoPoster: videoAvailable && draft.videoPoster?.trim() ? draft.videoPoster.trim() : undefined,
      videoCaptions: videoAvailable && draft.videoCaptions?.trim() ? draft.videoCaptions.trim() : undefined,
    };

    setDraft(finalProject);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmSave = async () => {
    if (saving) return;
    setIsConfirmModalOpen(false);
    setSaving(true);
    try {
      if (!await onSave(draft as ProjectItem)) setValidationError('Save could not be confirmed. Your draft is retained; reload the saved state before retrying.');
    } catch {
      setValidationError('Save failed. Your draft is retained. Try again.');
    } finally { setSaving(false); }
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] font-mono uppercase tracking-tight">
            {mode === 'add' ? 'ADD NEW PROJECT TO ARCHIVE' : `EDIT PROJECT: ${draft.name}`}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {mode === 'add'
              ? 'Draft project details. Mandatory confirmation is required before public publication.'
              : 'Modify project parameters. Changes will require explicit user confirmation before saving.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={uploading || posterUploading || saving}
          className="px-3 py-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--text-primary)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>CANCEL DRAFT</span>
        </button>
      </div>

      {validationError && (
        <div role="alert" className="p-3 rounded-lg bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 text-xs text-[var(--color-danger)] font-mono">
          {validationError}
        </div>
      )}

      <form onSubmit={handleOpenConfirmation} className="space-y-6">
        <div className="space-y-4">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
            01 / Basic Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={draft.name || ''}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. TAPAS or SureStep"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Category
              </label>
              <select
                value={draft.category || 'AI / ML'}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)] cursor-pointer"
              >
                <option value="AI / ML">AI / ML</option>
                <option value="FULL STACK">FULL STACK</option>
                <option value="COMPUTER VISION">COMPUTER VISION</option>
                <option value="AI AGENT">AI AGENT</option>
                <option value="RESEARCH">RESEARCH</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Status
              </label>
              <select
                value={draft.status || 'Prototype'}
                onChange={(e) =>
                  setDraft({ ...draft, status: e.target.value as ProjectItem['status'] })
                }
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)] cursor-pointer"
              >
                <option value="Implemented">Implemented</option>
                <option value="Prototype">Prototype</option>
                <option value="Research">Research</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Tagline / Subtitle
              </label>
              <input
                type="text"
                value={draft.tagline || ''}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                placeholder="e.g. Thermal Analytics & Public-health Advisory System"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
              Short Technical Description *
            </label>
            <textarea
              required
              rows={3}
              value={draft.description || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  description: e.target.value,
                  summary: e.target.value.slice(0, 180),
                })
              }
              placeholder="Concise technical description of the project, architecture, algorithms, and real-world utility."
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-sans focus:outline-hidden focus:border-[var(--accent-primary)] leading-relaxed"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
            02 / Technical &amp; Repository Information
          </h4>
          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
              Technologies (Comma Separated) *
            </label>
            <input
              type="text"
              required
              value={techInput}
              onChange={(e) => handleTechChange(e.target.value)}
              placeholder="React, FastAPI, Python, MongoDB, Scikit-learn"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={draft.githubUrl || ''}
                onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
                placeholder="https://github.com/sainithinreddy06/TAPAS"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Live Deployment URL (e.g. Netlify / Vercel)
              </label>
              <input
                type="url"
                value={draft.liveUrl || ''}
                onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
                placeholder="https://tapas-heat-intelligence.netlify.app/"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Case Study Slug (Optional)
              </label>
              <input
                type="text"
                value={draft.caseStudySlug || ''}
                onChange={(e) => setDraft({ ...draft, caseStudySlug: e.target.value })}
                placeholder="e.g. tapas or surestep"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                Achievement Badge (Optional)
              </label>
              <input
                type="text"
                value={draft.achievementBadge || ''}
                onChange={(e) => setDraft({ ...draft, achievementBadge: e.target.value })}
                placeholder="e.g. 3rd Place Hackathon"
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
            03 / Project Gallery Poster
          </h4>
          <p className="text-xs text-[var(--text-secondary)]">Shared cover for Work and Architecture. Recommended image: 1000 × 680 px (25:17). Works with or without a demonstration video.</p>
          {galleryPreview && <div className="w-full max-w-[250px] aspect-[25/17] bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
            <img ref={image => {
              // Set the URL as an image property, not as dynamically parsed HTML.
              if (image && galleryPreview && image.getAttribute('src') !== galleryPreview) image.src = galleryPreview;
            }} alt="Gallery poster preview" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
          </div>}
          <fieldset disabled={uploading || Boolean(posterUploading) || saving} className="space-y-3">
            <label className="block text-xs text-[var(--text-secondary)]">Google Drive or direct image URL (optional)
              <input type="text" value={draft.galleryPoster || ''} onChange={e => setDraft(prev => ({ ...prev, galleryPoster: e.target.value }))} placeholder="https://drive.google.com/file/d/…/view" className="mt-2 w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]" />
            </label>
            <label className="block text-xs text-[var(--text-secondary)]">Upload JPG, PNG or WebP (up to 5 MiB)
              <input type="file" accept="image/jpeg,image/png,image/webp" className="block mt-2 w-full" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void uploadPoster('galleryPoster', file); }} />
            </label>
            {draft.galleryPoster && <button type="button" className="min-h-11 text-xs underline" onClick={() => setDraft(prev => ({ ...prev, galleryPoster: undefined }))}>Remove custom gallery poster</button>}
          </fieldset>
          {posterTarget === 'galleryPoster' && <p role="status" className="text-xs">Uploading gallery poster…</p>}
          {posterUploadError && <p role="alert" className="text-xs text-[var(--color-danger)]">{posterUploadError}</p>}
          <p className="text-xs text-[var(--text-secondary)]">For Google Drive images, set access to Anyone with the link (Viewer). Visitors will request the image from Google. Direct uploads are recommended for reliable loading. Save and confirm to publish in both Work and Architecture. Leaving it empty uses the existing video poster or original artwork.</p>
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
            04 / Project Demonstration Video
          </h4>

          <fieldset disabled={uploading || posterUploading || saving}>
            <legend className="block text-xs font-mono text-[var(--text-secondary)] mb-2 uppercase font-medium">
              Is a project demonstration video available?
            </legend>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-[var(--text-primary)]">
                <input
                  type="radio"
                  name="videoAvailable"
                  checked={!videoAvailable}
                  onChange={() => {
                    setVideoAvailable(false);
                    setDraft((prev) => ({
                      ...prev,
                      videoUrl: undefined,
                      videoMimeType: undefined,
                      videoPoster: undefined,
                      videoCaptions: undefined,
                    }));
                  }}
                  className="accent-[var(--accent-primary)]"
                />
                <span>No</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-[var(--text-primary)]">
                <input
                  type="radio"
                  name="videoAvailable"
                  checked={videoAvailable}
                  onChange={() => setVideoAvailable(true)}
                  className="accent-[var(--accent-primary)]"
                />
                <span>Yes</span>
              </label>
            </div>
          </fieldset>

          {videoAvailable && (
            <div className="space-y-4 pl-2 border-l-2 border-[var(--accent-primary)]/30">
              <fieldset disabled={uploading || posterUploading || saving} className="flex flex-wrap gap-4 text-xs">
                <legend className="mb-2">Video source</legend>
                <label><input type="radio" name="videoSource" checked={videoSource === 'upload'} onChange={() => setVideoSource('upload')} /> Upload video</label>
                <label><input type="radio" name="videoSource" checked={videoSource === 'url'} onChange={() => setVideoSource('url')} /> External URL</label>
              </fieldset>
              {videoSource === 'upload' ? (
                <ProjectVideoUpload authFetch={authFetch} onBusy={setUploading} currentUrl={draft.videoUrl ?? undefined}
                  onUploaded={(url, mime) => setDraft(prev => ({ ...prev, videoUrl: url, videoMimeType: mime, videoCaptions: undefined }))} />
              ) : (
              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                  Video URL (MP4, WebM or Google Drive sharing link) *
                </label>
                <input
                  aria-label="Video URL"
                  required
                  type="url"
                  value={(draft.videoUrl as string) || ''}
                  onChange={(e) => {
                    const videoUrl = e.target.value;
                    setDraft(prev => ({ ...prev, videoUrl, videoMimeType: undefined,
                      ...(getDrivePreviewUrl(videoUrl) ? { videoCaptions: undefined } : {}) }));
                  }}
                  placeholder="https://drive.google.com/file/d/.../view"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
                />
              </div>
              )}

              {driveLink ? <p role="status" className="text-xs text-[var(--text-secondary)]">Google Drive detected. Its embedded controls may not work correctly on phones. For reliable inline playback, choose Upload video and select the original MP4/WebM (up to 50 MiB), or use a direct HTTPS media URL. Drive links remain supported with an external player option on mobile. Set sharing to Anyone with the link (Viewer) and test signed out.</p> : <>
              <div>
                <div>
                  <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                    Video Format
                  </label>
                  <select
                    aria-label="Video Format"
                    disabled={uploading || videoSource === 'upload'}
                    value={draft.videoMimeType || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        videoMimeType: (e.target.value || undefined) as ProjectItem['videoMimeType'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <option value="">Detect from URL</option>
                    <option value="video/mp4">MP4</option>
                    <option value="video/webm">WebM</option>
                  </select>
                </div>

              </div>

              <label className="block text-xs text-[var(--text-secondary)]">
                English captions URL (optional .vtt)
                <input type="url" value={draft.videoCaptions || ''}
                  onChange={e => setDraft({ ...draft, videoCaptions: e.target.value })}
                  className="mt-2 w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)]" />
              </label>
              </>}
                <div>
                  <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                    Poster Image URL (Optional)
                  </label>
                  <input
                    aria-label="Poster Image URL"
                    disabled={posterUploading || saving}
                    type={managedAssetType(draft.videoPoster) === 'poster' ? 'text' : 'url'}
                    value={(draft.videoPoster as string) || ''}
                    onChange={(e) => setDraft({ ...draft, videoPoster: e.target.value })}
                    placeholder="Public Google Drive link or direct HTTPS image URL"
                    aria-describedby="project-poster-help"
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)]"
                  />
                </div>
              <label className="block text-xs text-[var(--text-secondary)]">Or upload a JPG, PNG or WebP poster (max 5 MiB)
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading || posterUploading || saving} className="block mt-2 w-full" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void uploadPoster('videoPoster', file); }} />
              </label>
              {posterTarget === 'videoPoster' && <p role="status" className="text-xs">Uploading video poster…</p>}
              <p id="project-poster-help" className="text-xs text-[var(--text-secondary)]">Paste a public Google Drive image sharing link or a direct HTTPS image URL, or upload an image. Leave the poster URL empty to automatically display a cover using the project name, category and tagline. A custom HTTPS image overrides it for every video source. The built-in cover also appears if the custom image fails to load.</p>
              <p className="text-xs text-[var(--text-secondary)]">Upload an MP4 or WebM, paste a direct HTTPS media URL, or paste a Google Drive sharing link. For non-Drive media URLs without an extension, select the format explicitly. Caption files need CORS enabled. Selecting No removes the association only after confirming and saving.</p>
              {projectVideoError(draft) && <p role="status" className="text-sm text-[var(--color-danger)]">{projectVideoError(draft)}</p>}

            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setShowOptionalFields((prev) => !prev)}
            className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)] hover:underline uppercase cursor-pointer"
          >
            {showOptionalFields ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>
              {showOptionalFields ? 'Hide Optional Fields (Architecture, Features)' : 'Show Optional Fields (Architecture, Features)'}
            </span>
          </button>

          {showOptionalFields && (
            <div className="space-y-4 pt-4 mt-2">
              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5 uppercase">
                  Key Features (One per line)
                </label>
                <textarea
                  rows={4}
                  value={featuresInput}
                  onChange={(e) => handleFeaturesChange(e.target.value)}
                  placeholder="Real-time sensor anomaly detection&#10;Spatial density estimation&#10;FastAPI microservices pipeline"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-hidden focus:border-[var(--accent-primary)] leading-relaxed"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hasArchCheckbox"
                  checked={Boolean(draft.hasArchitecture)}
                  onChange={(e) => setDraft({ ...draft, hasArchitecture: e.target.checked })}
                  className="rounded border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--accent-primary)]"
                />
                <label htmlFor="hasArchCheckbox" className="text-xs font-mono text-[var(--text-primary)] cursor-pointer">
                  Includes Interactive System Architecture Diagram
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="px-3 py-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--accent-primary)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>{showPreview ? 'HIDE SHOWCASE PREVIEW' : 'SHOW SHOWCASE PREVIEW'}</span>
          </button>
          {showPreview && (
            <div className="mt-4">
              <ProjectPreview project={{ ...draft, videoUrl: videoAvailable ? draft.videoUrl : undefined, videoMimeType: videoAvailable ? draft.videoMimeType : undefined, videoPoster: videoAvailable ? draft.videoPoster : undefined, videoCaptions: videoAvailable ? draft.videoCaptions : undefined } as ProjectItem} number="01" />
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
          disabled={uploading || posterUploading || saving}
            className="px-4 py-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--text-primary)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer uppercase tracking-wider"
          >
            CANCEL
          </button>
          <button
            type="submit"
            disabled={saving || uploading || posterUploading}
            className="px-5 py-2.5 rounded-sm bg-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/90 text-white font-mono text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer flex items-center gap-2"
          >
            {mode === 'add' ? (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>PREVIEW &amp; ADD PROJECT</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>PREVIEW &amp; SAVE CHANGES</span>
              </>
            )}
          </button>
        </div>
      </form>

      <ProjectConfirmation
        isOpen={isConfirmModalOpen}
        type={mode === 'add' ? 'ADD' : 'EDIT'}
        projectName={draft.name || 'Project'}
        onConfirm={handleConfirmSave}
        onCancel={() => setIsConfirmModalOpen(false)}
      />
    </div>
  );
};
