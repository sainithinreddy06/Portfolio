import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePortfolio } from '../../content';
import type { ProjectItem } from '../../content/types';
import { Github } from '../common/SocialIcons';
import { ArrowRight, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ProjectShowcase } from './ProjectShowcase';
import { clampSpiral, getSpiralPose, getSpiralSlots, SLOTS_PER_PROJECT } from './workSpiralGeometry';
import { getPosterImageUrl } from '../../content/projectVideo';

// Known demo URLs retained for projects whose persisted snapshots omit liveUrl.
// SureStep is intentionally excluded until its current deployment is verified.
const learningExperimentIds = new Set(['surestep', 'traffiq', 'vidyavistaar']);
const featuredProjectIds = new Set(['pravaah', 'tapas']);
const learningExperimentDescriptions: Record<string, string> = {
  surestep: 'A 48-hour hackathon prototype exploring hiking-safety workflows, visual hazard detection, terrain-risk scoring, and GPS context. It is not a production navigation or safety system.',
  traffiq: 'A 48-hour hackathon prototype exploring a traffic dashboard and risk-analysis workflow. Prediction and external data integrations are experimental and should not be treated as operational traffic guidance.',
  vidyavistaar: 'A hackathon prototype exploring a student question-and-answer interface with Gemini AI and learning-progress visualizations. Personalization and analytics workflows remain experimental.',
};

const knownLiveDemoUrls: Record<string, string> = {
  pravaah: 'https://pravaah-frontend-bx3o.onrender.com',
  tapas: 'https://tapas-g0ly.onrender.com',
};


const isExperiment = (project: ProjectItem) =>
  learningExperimentIds.has(project.id.toLowerCase()) || project.category?.trim().toUpperCase() === 'LEARNING EXPERIMENTS';

function WorkProject({ project, index }: { project: ProjectItem; index: number }) {
  const isLearningExperiment = isExperiment(project);
  const projectId = project.id.toLowerCase();
  const liveDemoUrl = projectId === 'surestep' ? undefined : project.liveUrl || knownLiveDemoUrls[projectId];
  const projectNumber = String(index + 1).padStart(2, '0');
   // Apply override descriptions where applicable
  const displayedDescription = learningExperimentDescriptions[projectId] || (projectId === 'tapas'
    ? 'A public heat-safety frontend prototype combining place discovery, weather context, nearby map information, and sourced public-health references. Scientific risk layers and official relief inventories depend on separately configured, validated provider data.'
    : null);
   const displayProject = displayedDescription
    ? { ...project, description: displayedDescription }
    : project;
   return (
    <ProjectShowcase
      key={project.id}
      project={displayProject}
      projectNumber={projectNumber}
      isLearningExperiment={isLearningExperiment}
      liveDemoUrl={liveDemoUrl}
    />
  );

}

function ProjectCover({ project }: { project: ProjectItem }) {
  const [failed, setFailed] = useState(false);
  const poster = getPosterImageUrl(project.videoPoster);
  // Respect the existing player policy: no Drive requests before explicit playback.
  const safePoster = poster && new URL(poster, 'https://portfolio.invalid').hostname !== 'drive.google.com' ? poster : undefined;
  return safePoster && !failed
    ? <img src={safePoster} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" draggable={false} onError={() => setFailed(true)} />
    : <span className="work-spiral-cover-fallback">{project.name}</span>;
}

function SpiralGallery({ projects }: { projects: ProjectItem[] }) {
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const suppressClick = useRef(false);
  const gesture = useRef<{ id: number; x: number; y: number; origin: number; position: number; axis: 'x' | 'y' | null } | null>(null);
  const count = projects.length;
  const active = clampSpiral(selected, count);
  const position = clampSpiral(dragPosition ?? active, count);
  const detailIndex = projects.findIndex((project) => project.id === detailId);
  const select = (index: number) => { setSelected(clampSpiral(index, count)); setDragPosition(null); };
  const open = (index: number) => { select(index); setDetailId(projects[index].id); };
  useEffect(() => {
    const element = dialog.current;
    if (detailIndex >= 0 && element && !element.open) element.showModal();
  }, [detailIndex]);

  const onDown = (event: React.PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (count < 2 || !event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: active, position: active, axis: null };
  };
  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { gesture.current = null; return; }
      drag.axis = event.pointerType === 'touch' || Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      event.currentTarget.setPointerCapture(event.pointerId);
      suppressClick.current = true;
    }
    const distance = drag.axis === 'x' ? dx : dy;
    drag.position = clampSpiral(drag.origin - distance / Math.max(100, Math.min(220, event.currentTarget.clientWidth * .22)), count);
    setDragPosition(drag.position);
  };
  const finish = (event: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (cancelled) setDragPosition(null);
    else if (drag.axis) select(Math.round(drag.position));
  };

  const cover = (project: ProjectItem, index: number, tabIndex?: number) =>
    <button type="button" className="work-spiral-face work-spiral-project" data-project-id={project.id.toLowerCase()}
      data-active={index === active} aria-label={'Open ' + project.name} tabIndex={tabIndex} onClick={() => open(index)}>
      <ProjectCover key={project.id + ':' + (project.videoPoster || '')} project={project} />
    </button>;

  return (
    <div className="work-spiral" aria-label="Interactive spiral project gallery">
      {!reducedMotion && <>
        <div className="work-spiral-top">
          <span className="work-spiral-count" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <p>Drag to spin · Select a cover to open</p>
          <div className="work-spiral-controls">
            <button type="button" aria-label="Previous project" disabled={active === 0} onClick={() => select(active - 1)}><ChevronLeft size={20} /></button>
            <button type="button" aria-label="Next project" disabled={active === count - 1} onClick={() => select(active + 1)}><ChevronRight size={20} /></button>
          </div>
        </div>
        <div className="work-spiral-stage" data-dragging={dragPosition !== null}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={(event) => finish(event)}
          onPointerCancel={(event) => finish(event, true)} onLostPointerCapture={(event) => finish(event, true)}
          onPointerLeave={(event) => { if (!gesture.current?.axis) finish(event, true); }}
          onClickCapture={(event) => { if (suppressClick.current && event.detail !== 0) { event.stopPropagation(); suppressClick.current = false; } }}>
          <div className="work-spiral-world">
            {getSpiralSlots(position, count).map((slot) => {
              const index = slot / SLOTS_PER_PROJECT;
              const project = Number.isInteger(index) ? projects[index] : undefined;
              const pose = getSpiralPose(slot, position, count);
              return <div key={slot} className="work-spiral-tile" style={{
                transform: 'translateY(calc(' + pose.y + ' * var(--spiral-pitch))) rotateY(' + pose.angle + 'deg) translateZ(var(--spiral-radius))',
              }}>
                {project ? cover(project, index, index === active ? 0 : -1) : <div className="work-spiral-face work-spiral-empty" aria-hidden="true" />}
                <div className="work-spiral-face work-spiral-back" aria-hidden="true" />
              </div>;
            })}
          </div>
        </div>
      </>}
      {reducedMotion && <div className="work-spiral-static">{projects.map((project, index) => <div key={project.id}>{cover(project, index)}</div>)}</div>}
      <nav className="work-spiral-jump" aria-label="Open a project">
        {projects.map((project, index) => <button key={project.id} type="button" aria-current={index === active ? 'true' : undefined} onClick={() => open(index)}>{project.name}</button>)}
      </nav>
      {detailIndex >= 0 && <dialog ref={dialog} className="work-spiral-dialog" aria-label={projects[detailIndex].name} onClose={() => setDetailId(null)}>
        <div className="work-spiral-dialog-bar"><span>{projects[detailIndex].name}</span><button type="button" aria-label="Close project" onClick={() => dialog.current?.close()}><X size={22} /></button></div>
        <WorkProject key={projects[detailIndex].id} project={projects[detailIndex]} index={detailIndex} />
      </dialog>}
    </div>
  );
}

export const SelectedWork: React.FC = () => {
  const { projects, isLoadingProjects, projectsError, lastSyncedTimestamp, syncWithGitHubNow } = usePortfolio();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const visibleProjects = useMemo(() => projects.filter((project) => project.visible !== false), [projects]);
  const orderedProjects = useMemo(() => {
    const featured = visibleProjects.filter((project) => !isExperiment(project) && (featuredProjectIds.has(project.id.toLowerCase()) || project.featured === true));
    const others = visibleProjects.filter((project) => !featured.includes(project));
    return [...featured, ...others];
  }, [visibleProjects]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      await syncWithGitHubNow();
      setSyncFeedback('Projects updated with latest repository metadata.');
    } catch (err) {
      setSyncFeedback(err instanceof Error ? err.message : 'GitHub sync failed. Showing the last saved project data.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <section id="work" aria-label="Work" className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="work-spiral-heading">
          <h2 className="font-mono font-semibold tracking-widest uppercase">03 / WORK</h2>
        </div>
        {syncFeedback && <p role="status" className="mb-3 text-sm text-[var(--text-secondary)]">{syncFeedback}</p>}
        {projectsError && <div role="alert" className="mb-4 flex items-center justify-between gap-3 text-sm text-[var(--color-warning)]"><span className="flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /> Offline or network notice: displaying cached repository snapshot.</span><button type="button" className="min-h-11 underline" disabled={isSyncing} onClick={handleManualSync}>Retry</button></div>}
        {orderedProjects.length > 0 ? <SpiralGallery projects={orderedProjects} /> : isLoadingProjects ? <p role="status" className="py-16 text-center text-[var(--text-secondary)]">Loading projects…</p> : <div className="py-16 text-center"><p>No eligible repositories found.</p><button type="button" className="min-h-11 underline" disabled={isSyncing} onClick={handleManualSync}>Sync GitHub repositories</button></div>}
        <div className="work-spiral-footer">
          <span className="text-[var(--text-muted)]">GitHub {lastSyncedTimestamp ? '· ' + new Date(lastSyncedTimestamp).toLocaleDateString() : ''}</span>
          <button type="button" aria-label="Refresh GitHub repositories" title="Refresh GitHub repositories" disabled={isSyncing} onClick={handleManualSync}><RefreshCw className={isSyncing ? 'animate-spin' : ''} size={16} /></button>
          <a href="https://github.com/sainithinreddy06" target="_blank" rel="noopener noreferrer"><Github className="w-4 h-4" /> All repositories <ArrowRight size={14} /></a>
        </div>
      </div>
    </section>
  );
};
