import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePortfolio } from '../../content';
import type { ProjectItem } from '../../content/types';
import { Github } from '../common/SocialIcons';
import { ArrowRight, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, X, Pause, Play } from 'lucide-react';
import { ProjectShowcase } from './ProjectShowcase';
import { clampSpiral, getSpiralPose, getSpiralSlots, SLOTS_PER_PROJECT, getSpiralPanelCount, scrollSpiralPosition, settleSpiralPosition, applySpiralSelection, SPIRAL_STEP, getSpiralFaceShade, getSpiralLabelOpacity } from './workSpiralGeometry';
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

// Original graphical fallback covers; not screenshots.
function ProjectCoverArtwork({ id }: { id: string }) {
  const colors: Record<string, [string, string, string]> = {
    pravaah: ['#102b3c', '#73c0ca', '#b8e0dd'],
    tapas: ['#673b2b', '#f1ac54', '#f8dfaa'],
    surestep: ['#203e34', '#9fc69c', '#e1e6b9'],
    traffiq: ['#233747', '#a0b8c7', '#e9c879'],
    vidyavistaar: ['#51482e', '#d4b779', '#f2e6c9'],
  };
  const [bg, mid, bright] = colors[id] || ['#2d3941', '#92b4b0', '#e0ece7'];
  return <svg aria-hidden="true" viewBox="0 0 320 220" className="work-spiral-cover-art" preserveAspectRatio="xMidYMid meet">
    <rect width="320" height="220" fill={bg}/>
    {id === 'pravaah' ? <>
      {Array.from({length: 10}, (_, i)=><path key={i} d={'M-20 '+(i*26)+' C90 '+(100+i*15)+', 200 '+(-50+i*25)+', 340 '+(40+i*25)} stroke={i%3===0?bright:mid} strokeWidth={i%3===0?4:1.5} fill="none" opacity=".75"/>)}
      <path d="M23 170 L107 101 169 127 258 45" stroke={bright} strokeWidth="3" fill="none"/>
    </> : id === 'tapas' ? <>
      {[90,75,60,45,30].map((r,i)=><circle key={r} cx="172" cy="100" r={r} fill={i===4?bright:mid} opacity={.16+i*.16}/>)}
      <path d="M0 220V172H35V138H69V178H104V149H143V181H189V127H231V162H270V142H320V220Z" fill={bg} stroke={bright} strokeWidth="2"/>
    </> : id === 'surestep' ? <>
      <path d="M-20 220 L90 42 144 125 203 24 340 220Z" fill={mid} opacity=".7"/>
      <path d="M-10 220 L104 104 159 165 236 89 340 220Z" fill={bg} stroke={bright} strokeWidth="2"/>
      <path d="M51 220 Q120 170 130 134 T203 24" stroke={bright} strokeWidth="4" strokeDasharray="7 8" fill="none"/>
    </> : id === 'traffiq' ? <>
      {Array.from({length:6},(_,i)=><path key={i} d={'M'+(i*62-30)+' 0 L'+(i*62+95)+' 220 M0 '+(i*48-30)+' L320 '+(i*48-95)} stroke={mid} strokeWidth="3" opacity=".35"/>)}
      <path d="M-10 181 L99 181 142 98 208 98 266 24 330 24" stroke={bright} strokeWidth="8" fill="none"/>
    </> : id === 'vidyavistaar' ? <>
      <path d="M160 65 Q100 34 37 56 L37 164 Q100 143 160 175 Q220 143 283 164 L283 56 Q220 34 160 65Z" fill={mid} stroke={bright} strokeWidth="3"/>
      <path d="M160 65V175 M62 85 Q105 75 137 98 M62 111 Q105 101 137 124 M183 98 Q222 75 258 85 M183 124 Q222 101 258 111" stroke={bg} strokeWidth="4" fill="none"/>
    </> : <>
      {[0,1,2,3,4].map(i=><rect key={i} x={42+i*48} y={145-i*22} width="29" height={50+i*22} fill={i===4?bright:mid} opacity=".85"/>)}
      <path d="M31 147 L95 114 155 124 220 52 283 28" stroke={bright} strokeWidth="3" fill="none"/>
    </>}
  </svg>;
}

function ProjectCover({ project }: { project: ProjectItem }) {
  const [failed, setFailed] = useState(false);
  const poster = getPosterImageUrl(project.videoPoster);
  // Respect the existing player policy: no Drive requests before explicit playback.
  const safePoster = poster && new URL(poster, 'https://portfolio.invalid').hostname !== 'drive.google.com' ? poster : undefined;
  return safePoster && !failed
    ? <img src={safePoster} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" draggable={false} onError={() => setFailed(true)} />
    : <ProjectCoverArtwork id={project.id.toLowerCase()} />;
}

function readSpiralScroll(element: HTMLDivElement, count: number) {
  if (count < 2) return 0;
  const rect = element.getBoundingClientRect();
  const tile = element.querySelector<HTMLElement>('[data-spiral-slot="0"]');
  const world = element.querySelector<HTMLElement>('.work-spiral-world');
  if (!tile || !world) return 0;
  const tileMatrix = new DOMMatrixReadOnly(getComputedStyle(tile).transform);
  const worldMatrix = new DOMMatrixReadOnly(getComputedStyle(world).transform);
  const firstY = getSpiralPose(0, 0, count).y;
  const pitch = tileMatrix.m42 / firstY;
  const radius = tileMatrix.m43 + 2;
  const perspective = parseFloat(getComputedStyle(element).perspective);
  const tilt = Math.atan2(worldMatrix.m23, worldMatrix.m33) * 180 / Math.PI;
  const viewportCenter = 76 + Math.max(0, window.innerHeight - 76) / 2;
  return scrollSpiralPosition(viewportCenter - (rect.top + rect.height / 2), count, pitch, radius, perspective, tilt);
}

function SpiralGallery({ projects }: { projects: ProjectItem[] }) {
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const [dragPosition, setDragPosition] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [idlePaused, setIdlePaused] = useState(false);
  const [inView, setInView] = useState(false);
  const selectionAnchor = useRef<{ natural: number; selected: number } | null>(null);
  const [scrollPosition, setScrollPosition] = useState<number | null>(null);
  const suppressClick = useRef(false);
  const gesture = useRef<{ id: number; x: number; y: number; origin: number; position: number; axis: 'x' | 'y' | null } | null>(null);
  const count = projects.length;
  const position = clampSpiral(dragPosition ?? scrollPosition ?? selected, count);
  const active = Math.round(position);
  const detailIndex = projects.findIndex((project) => project.id === detailId);
  const select = (index: number) => {
    const next = clampSpiral(index, count);
    setSelected(next);
    setDragPosition(null);
    if (!reducedMotion && stage.current && count > 1) {
      selectionAnchor.current = { natural: readSpiralScroll(stage.current, count), selected: next };
      setScrollPosition(next);
    }
  };
  const open = (index: number) => { setDetailId(projects[index].id); };
  useEffect(() => {
    const element = stage.current;
    if (reducedMotion || !element) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [reducedMotion]);
  useEffect(() => {
    if (reducedMotion || count < 2) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!stage.current || gesture.current?.axis) return;
      const rect = stage.current.getBoundingClientRect();
      if (rect.bottom <= 76 || rect.top >= window.innerHeight) selectionAnchor.current = null;
      const natural = readSpiralScroll(stage.current, count);
      setScrollPosition(settleSpiralPosition(applySpiralSelection(natural, count, selectionAnchor.current), count));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [count, reducedMotion]);
  useEffect(() => {
    const element = dialog.current;
    if (detailIndex >= 0 && element && !element.open) element.showModal();
  }, [detailIndex]);

  const onDown = (event: React.PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (count < 2 || !event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: position, position, axis: null };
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

  const cover = (project: ProjectItem, index: number) =>
    <button type="button" className="work-spiral-face work-spiral-project" data-project-id={project.id.toLowerCase()}
      data-active={index === active} aria-label={'Open ' + project.name} onFocus={(event) => { if (!reducedMotion && event.currentTarget.matches(':focus-visible')) select(index); }} onClick={() => open(index)}>
      <ProjectCover key={project.id + ':' + (project.videoPoster || '')} project={project} />
    </button>;

  return (
    <div className="work-spiral" aria-label="Interactive spiral project gallery">
      {!reducedMotion && <div className="work-spiral-scroll-track">
        <div className="work-spiral-top">
          <span className="work-spiral-count" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          <p>Scroll or drag to spin · Select a cover</p>
          <div className="work-spiral-controls">
            <button type="button" aria-label={idlePaused ? 'Resume ambient gallery motion' : 'Pause ambient gallery motion'} title={idlePaused ? 'Resume ambient motion' : 'Pause ambient motion'} onClick={() => setIdlePaused((paused) => !paused)}>{idlePaused ? <Play size={17} /> : <Pause size={17} />}</button>
            <button type="button" aria-label="Previous project" disabled={active === 0} onClick={() => select(active - 1)}><ChevronLeft size={20} /></button>
            <button type="button" aria-label="Next project" disabled={active === count - 1} onClick={() => select(active + 1)}><ChevronRight size={20} /></button>
          </div>
        </div>
        <div ref={stage} className="work-spiral-stage" style={{ "--spiral-span": Math.max(0, getSpiralPanelCount(count) - 1) } as React.CSSProperties} data-dragging={dragPosition !== null} data-idle={inView && !idlePaused && detailIndex < 0 && dragPosition === null}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={(event) => finish(event)}
          onPointerCancel={(event) => finish(event, true)} onLostPointerCapture={(event) => finish(event, true)}
          onPointerLeave={(event) => { if (!gesture.current?.axis) finish(event, true); }}
          onClickCapture={(event) => { if (suppressClick.current && event.detail !== 0) { event.stopPropagation(); suppressClick.current = false; } }}>
          <div className="work-spiral-world">
            <div className="work-spiral-rotor" style={{ transform: 'rotateY(' + (-position * SPIRAL_STEP) + 'deg)' }}>
            {getSpiralSlots(count).map((slot) => {
              const index = slot / SLOTS_PER_PROJECT;
              const project = Number.isInteger(index) ? projects[index] : undefined;
              const pose = getSpiralPose(slot, 0, count);
              const shade = getSpiralFaceShade(pose.angle - position * SPIRAL_STEP);
              return <div key={slot} data-spiral-slot={slot} className="work-spiral-tile" style={{
                transform: 'translateY(calc(' + pose.y + ' * var(--spiral-pitch))) rotateY(' + pose.angle + 'deg) translateZ(var(--spiral-radius))',
                '--spiral-shade': shade,
                '--spiral-label-opacity': getSpiralLabelOpacity(pose.angle - position * SPIRAL_STEP),
              } as React.CSSProperties}>
                {project ? <>
                  {cover(project, index)}
                  <span className="work-spiral-caption" aria-hidden="true">{project.name}</span>
                </> : <div className="work-spiral-face work-spiral-empty" aria-hidden="true" />}
                <div className="work-spiral-face work-spiral-back" aria-hidden="true" />
              </div>;
            })}
            </div>
          </div>
        </div>
      </div>}
      {reducedMotion && <div className="work-spiral-static">{projects.map((project, index) => <div key={project.id}>{cover(project, index)}<span className="work-spiral-caption" aria-hidden="true">{project.name}</span></div>)}</div>}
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
