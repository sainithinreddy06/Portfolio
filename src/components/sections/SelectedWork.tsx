import React, { useMemo, useState, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePortfolio } from '../../content';
import type { ProjectItem } from '../../content/types';
import { Github } from '../common/SocialIcons';
import { ArrowRight, RefreshCw, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProjectShowcase } from './ProjectShowcase';
import { clampSpiral, getSpiralPose } from './workSpiralGeometry';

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

function SpiralGallery({ projects }: { projects: ProjectItem[] }) {
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; origin: number; position: number; active: boolean } | null>(null);
  const count = projects.length;
  const active = clampSpiral(selected, count);
  const position = clampSpiral(dragPosition ?? active, count);
  const select = (index: number) => {
    setSelected(clampSpiral(index, count));
    setDragPosition(null);
  };

  const onDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count < 2 || !event.isPrimary || event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('a, button, input, select, textarea, video, iframe, [role="slider"], [contenteditable], .project-video-shell')) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: active, position: active, active: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.active && Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
    if (event.pointerType === 'touch' && !drag.active && Math.abs(dy) > Math.abs(dx)) {
      gesture.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      return;
    }
    drag.active = true;
    const distance = event.pointerType === 'touch' || Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    const pixelsPerProject = Math.max(110, Math.min(240, event.currentTarget.clientWidth * .23));
    drag.position = clampSpiral(drag.origin - distance / pixelsPerProject, count);
    setDragPosition(drag.position);
  };
  const finish = (event: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (cancelled) setDragPosition(null);
    else if (drag.active) select(Math.round(drag.position));
  };

  if (reducedMotion) {
    return <div className="work-spiral-static">{projects.map((project, index) => <WorkProject key={project.id} project={project} index={index} />)}</div>;
  }

  const curve = Array.from({ length: 81 }, (_, i) => {
    const p = getSpiralPose(position - 2.75 + i / 80 * 5.5, position);
    return (i === 0 ? 'M' : 'L') + (500 + p.x * 10).toFixed(1) + ' ' + (300 + p.y * 6).toFixed(1);
  }).join(' ');
  const current = projects[active];
  const frontPose = getSpiralPose(active, position);

  return (
    <div className="work-spiral" aria-label="Interactive spiral project gallery">
      <div className="work-spiral-top">
        <span className="work-spiral-count" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
        <p>{count > 1 ? 'Drag to rotate the spiral' : 'Project gallery'}</p>
        <div className="work-spiral-controls">
          <button type="button" aria-label="Previous project" disabled={active === 0} onClick={() => select(active - 1)}><ChevronLeft size={20} /></button>
          <button type="button" aria-label="Next project" disabled={active === count - 1} onClick={() => select(active + 1)}><ChevronRight size={20} /></button>
        </div>
      </div>
      <div
        className="work-spiral-stage"
        data-dragging={dragPosition !== null}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={finish}
        onPointerCancel={(event) => finish(event, true)}
        onLostPointerCapture={(event) => finish(event, true)}
      >
        <svg className="work-spiral-track" aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none">
          <line x1="500" y1="16" x2="500" y2="584" className="work-spiral-axis" />
          <path d={curve} className="work-spiral-helix" />
        </svg>
        {projects.map((project, index) => {
          if (index === active) return null;
          const pose = getSpiralPose(index, position);
          if (Math.abs(index - position) > 2.75) return null;
          return (
            <div key={project.id} aria-hidden="true" className="work-spiral-plane"
              style={{ left: (50 + pose.x) + '%', top: (50 + pose.y) + '%', opacity: pose.opacity, zIndex: 1 + Math.round(pose.depth * 2),
                transform: 'translate(-50%, -50%) rotateY(' + pose.rotation + 'deg) scale(' + pose.scale + ')' }}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{project.name}</strong>
              <small>{project.tagline || project.category || project.status}</small>
            </div>
          );
        })}
        <div className="work-spiral-front" style={{
          transform: 'translate(' + frontPose.x + '%, ' + (frontPose.y * .75) + 'px) rotateY(' + frontPose.rotation + 'deg) scale(' + frontPose.scale + ')',
        }}>
          <WorkProject key={current.id} project={current} index={active} />
        </div>
      </div>
      {count > 1 && <nav className="work-spiral-jump" aria-label="Choose a project">
        {projects.map((project, index) => <button key={project.id} type="button" aria-current={index === active ? 'true' : undefined} onClick={() => select(index)}>{String(index + 1).padStart(2, '0')} <span>{project.name}</span></button>)}
      </nav>}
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
