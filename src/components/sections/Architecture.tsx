import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import type { ArchitectureDiagramNode } from '../../content/types';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { ArrowRight, CheckCircle2, Clock, Cpu, X, Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { ArchitectureScene } from './ArchitectureScene';
import { describeStage, describeProcess, nextWorkflowTick, workflowMoment } from './architectureSimulation';
import { ArchitectureProcess } from './ArchitectureProcess';
import { ProjectCover } from './SelectedWork';

function StatusIcon({ status }: { status: ArchitectureDiagramNode['status'] }) {
  if (status === 'Implemented') return <CheckCircle2 size={14} className="text-[var(--color-success)]" aria-hidden="true" />;
  if (status === 'Prototype') return <Cpu size={14} className="text-[var(--accent-secondary)]" aria-hidden="true" />;
  return <Clock size={14} className="text-[var(--text-muted)]" aria-hidden="true" />;
}

function WorkflowSimulation({ projectId, projectName, nodes }: { projectId: string; projectName: string; nodes: ArchitectureDiagramNode[] }) {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(() => !document.hidden);
  const count = nodes.length;
  const { index: activeIndex, actionIndex, transferring } = workflowMoment(tick, count);
  const running = playing && visible && count > 0;
  const active = nodes[activeIndex];
  const detail = active ? describeStage(projectId, active) : null;
  const actions = active ? describeProcess(projectId, active) : [];

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduce = (event: MediaQueryListEvent) => { if (event.matches) setPlaying(false); };
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', reduce);
    return () => { document.removeEventListener('visibilitychange', update); motion.removeEventListener('change', reduce); };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setTick(value => nextWorkflowTick(value,count)), transferring ? 1400 : 1850);
    return () => window.clearTimeout(timer);
  }, [running, tick, count, transferring]);

  function selectStage(index: number) {
    setPlaying(false);
    setTick(Math.max(0,Math.min(count-1,index))*4);
  }

  if (!active || !detail) return <p className="text-sm text-[var(--text-secondary)]">No architecture stages have been documented for this project yet.</p>;
  return <div className="architecture-simulation" data-running={running} data-project={projectId}>
    <div className="architecture-playbar">
      <div><span className="architecture-simulation-label">ANIMATED WORKFLOW</span><strong>{transferring ? 'Passing data to the next stage' : actions[actionIndex].title}</strong></div>
      <div className="architecture-player-controls">
        <button type="button" aria-label="Restart workflow" onClick={() => setTick(0)}><RotateCcw size={17}/></button>
        <button type="button" aria-label="Previous stage" disabled={activeIndex===0} onClick={() => selectStage(activeIndex-1)}><ChevronLeft size={18}/></button>
        <button type="button" className="architecture-play-toggle" disabled={count===0} onClick={() => setPlaying(value => !value)}>{playing ? <Pause size={17}/> : <Play size={17}/>} {playing ? 'Pause' : 'Play'}</button>
        <button type="button" aria-label="Next stage" disabled={activeIndex===count-1} onClick={() => selectStage(activeIndex+1)}><ChevronRight size={18}/></button>
        <span className="architecture-stage-counter">{activeIndex+1} / {count}</span>
      </div>
    </div>
    <div className="architecture-progress" aria-hidden="true">{nodes.map((node,i) => <span key={node.id} data-progress={i===activeIndex?'active':i<activeIndex?'passed':'waiting'}/>)}</div>
    <div className="architecture-process-layout">
      <ArchitectureProcess key={active.id+':'+actionIndex+':'+transferring} action={actions[actionIndex]} stage={active} actionIndex={actionIndex} transferring={transferring} running={running} nextLabel={nodes[activeIndex+1]?.label}/>
      <div className="architecture-process-overview">
        <ArchitectureScene projectId={projectId} nodes={nodes} activeIndex={activeIndex} transferring={transferring} running={running} onSelect={selectStage}/>
        <div className="architecture-process-actions" aria-label="Operations in this stage">
          {actions.map((action,i)=><button type="button" key={i} aria-pressed={i===actionIndex&&!transferring} onClick={()=>{setPlaying(false);setTick(activeIndex*4+i);}}><span>{String(i+1).padStart(2,'0')}</span>{action.title}</button>)}
        </div>
      </div>
    </div>
    <nav className="architecture-chapters" aria-label="Select workflow chapter">
      {nodes.map((node,index) => <button type="button" key={node.id} aria-pressed={index===activeIndex} onClick={() => selectStage(index)}><span>{String(index+1).padStart(2,'0')}</span>{node.label}</button>)}
    </nav>
    <section className="architecture-inspector" aria-label="Selected stage details">
      <div className="architecture-inspector-heading"><span className="architecture-simulation-label">STAGE {String(activeIndex+1).padStart(2,'0')} / INSPECT COMPONENT</span><span className="architecture-flow-status"><StatusIcon status={active.status}/>{active.status}</span></div>
      <h4>{active.label}</h4><p>{detail.role}</p>
      <dl className="architecture-inspector-io"><div><dt>Input</dt><dd>{detail.input}</dd></div><div><dt>Responsibility</dt><dd>{active.sublabel || active.label}</dd></div><div><dt>Output</dt><dd>{detail.output}</dd></div></dl>
      <p className="architecture-inspector-note">{active.status==='Planned'?'This stage is planned, not an implemented service.':active.status==='Prototype'?'This stage represents a prototype capability, not a production guarantee.':'Implemented status is taken from the portfolio documentation, not a new runtime verification.'}</p>
    </section>
  </div>;
}

// Four-sided chip fan-out, with angled PCB tracks and independent signal pulses.
const circuitTracks = Array.from({ length: 10 }, (_, i) => {
  const pin = 177 + i * 12;
  const rightY = 175 + i * 12;
  const bendX = 340 + i * 19;
  const endY = i < 5 ? 28 + i * 30 : 275 + (i - 5) * 64;
  const endX = 760 + (i % 4) * 96;
  const topY = 24 + (i % 3) * 20;
  const bottomY = 420 + i * 23;
  return [
    { d: `M296 ${rightY} H${bendX} L${bendX + Math.abs(endY-rightY)} ${endY} H${endX}`, x: endX, y: endY },
    { d: `M164 ${rightY} H${128 - i * 3} L${92 - i * 3} ${rightY + (i < 5 ? -36 : 36)} H${18 + i % 3 * 12}`, x: 18 + i % 3 * 12, y: rightY + (i < 5 ? -36 : 36) },
    { d: `M${pin} 164 V${104 - i % 3 * 12} L${pin + (i < 5 ? -30 : 30)} ${74 - i % 3 * 12} V${topY}`, x: pin + (i < 5 ? -30 : 30), y: topY },
    { d: `M${pin} 296 V${330 + i * 4} L${pin + (i < 5 ? -70 : 70)} ${400 + i * 4} V${bottomY}`, x: pin + (i < 5 ? -70 : 70), y: bottomY },
  ];
}).flat();

function CircuitBoard({ secondary = false }: { secondary?: boolean }) {
  return <svg className={secondary ? 'architecture-circuit-board architecture-circuit-secondary' : 'architecture-circuit-board'} viewBox="0 0 1100 680" preserveAspectRatio="xMinYMin slice" aria-hidden="true" focusable="false" fill="none">
    <g className="architecture-circuit-lines" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      {circuitTracks.map((track, i) => <g key={i}>
        <path d={track.d} vectorEffect="non-scaling-stroke" />
        <circle cx={track.x} cy={track.y} r="4.5" vectorEffect="non-scaling-stroke" />
        <path d={track.d} pathLength="100" className="architecture-circuit-pulse" vectorEffect="non-scaling-stroke" style={{ animationDuration: (4.8 + i % 7 * .57) + 's', animationDelay: -(i * 1.37 % 8) + 's' }} />
      </g>)}
      <rect className="architecture-chip" x="164" y="164" width="132" height="132" rx="3" vectorEffect="non-scaling-stroke" />
      <rect x="174" y="174" width="112" height="112" rx="2" vectorEffect="non-scaling-stroke" />
      <rect x="194" y="194" width="72" height="72" rx="2" vectorEffect="non-scaling-stroke" opacity=".6" />
      {Array.from({ length: 10 }, (_, i) => {
        const p = 177 + i * 12;
        return <path key={i} d={`M152 ${p}H164 M296 ${p}H308 M${p} 152V164 M${p} 296V308`} strokeWidth="3.5" vectorEffect="non-scaling-stroke" />;
      })}
      {[{x:440,y:111},{x:680,y:174},{x:514,y:336},{x:860,y:295},{x:365,y:472},{x:925,y:505}].map(({x,y},i) => <g key={i} transform={`translate(${x} ${y})`}>
        <rect x="-14" y="-8" width="28" height="16" rx="1" />
        <path d="M-10 -12V-8 M0 -12V-8 M10 -12V-8 M-10 8V12 M0 8V12 M10 8V12" />
        <circle cx="0" cy="0" r="2.4" fill="currentColor" />
      </g>)}
      {Array.from({length: 24}, (_,i) => <g key={i} opacity=".65" transform={`translate(${327 + (i*137)%720} ${40+(i*83)%590})`}><path d="M0 0H9 M0 5H5" strokeWidth="2.4"/><circle cx="14" cy="2" r="1.4" fill="currentColor"/></g>)}
    </g>
  </svg>;
}

export const Architecture: React.FC = () => {
  const { content } = usePortfolio();
  const architectureProjects = content.projects.filter(p => p.hasArchitecture && p.architectureFlow);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [ambientPaused, setAmbientPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const currentProject = architectureProjects.find(p => p.id === activeProjectId);
  // The persisted live snapshot may predate the curated TAPAS status correction.
  // Keep the public architecture view honest until the database snapshot is refreshed.
  const currentNodes = currentProject?.id === 'tapas'
    ? currentProject.architectureFlow?.nodes.map((node) => ({
        ...node,
        status: node.status === 'Planned' ? 'Planned' as const : 'Prototype' as const,
      })) || []
    : currentProject?.architectureFlow?.nodes || [];
  const currentArchitectureSummary = currentProject?.id === 'tapas'
    ? 'Frontend prototype architecture. Scientific risk layers and verified relief inventories depend on configured, validated data providers.'
    : currentProject?.architectureFlow?.summary || '';

  useEffect(() => {
    if (currentProject && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [currentProject]);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="architecture" ref={section} data-circuit-motion={inView && !ambientPaused && !currentProject} aria-label="System Architecture" className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="architecture-circuit-background" aria-hidden="true">
        <CircuitBoard />
        <CircuitBoard secondary />
      </div>
      <div className="architecture-drafting-sheet">
        <div className="architecture-sheet-heading mb-10">
          <EngineeringModeBadge
            componentName="ArchitectureSection"
            notes="Project Workflow Diagrams · Accessible HTML Flows"
            className="mb-3"
          />
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              05 / ARCHITECTURE
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            System Architecture
          </h2>
          <div className="border-b border-dashed border-[var(--border-subtle)] my-2 w-full" />
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl">
            Select a project poster to explore its system workflow, component responsibilities and documented implementation stages.
          </p>
          <button type="button" className="architecture-motion-toggle" onClick={() => setAmbientPaused(value => !value)}>{ambientPaused ? 'Resume circuit motion' : 'Pause circuit motion'}</button>
        </div>

        <div className="architecture-posters">
          {architectureProjects.map((project) => (
            <button type="button" key={project.id} className="architecture-poster" onClick={() => setActiveProjectId(project.id)} aria-haspopup="dialog" aria-label={`View ${project.name} system workflow`}>
              <span className="architecture-poster-visual">
                <ProjectCover key={project.id + ':' + (project.galleryPoster || project.videoPoster || '')} project={project} />
              </span>
              <span className="architecture-poster-info">
                <span className="architecture-poster-title">{project.name}</span>
                <span className="architecture-poster-tagline">{project.tagline || project.summary}</span>
                <span className="architecture-poster-action"><span>{project.architectureFlow?.nodes.length ?? 0} stages · View workflow</span><ArrowRight size={17} aria-hidden="true" /></span>
              </span>
            </button>
          ))}
        </div>
        {architectureProjects.length === 0 && <p className="text-sm text-[var(--text-secondary)]">No project workflows have been documented yet.</p>}

        {currentProject && currentProject.architectureFlow && (
          <dialog ref={dialog} className="architecture-workflow-dialog" aria-labelledby="architecture-workflow-title" onClose={() => setActiveProjectId(null)}>
            <div className="architecture-dialog-bar">
              <span>05 / SYSTEM ARCHITECTURE</span>
              <button type="button" aria-label="Close workflow" onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true" /></button>
            </div>
            <div className="architecture-dialog-content">
              <header className="architecture-workflow-header">
                <span className="architecture-workflow-kicker">{currentProject.name} / {currentNodes.length} DOCUMENTED STAGES</span>
                <h3 id="architecture-workflow-title">{currentProject.architectureFlow.title}</h3>
                <p>{currentArchitectureSummary}</p>
                <div className="architecture-status-legend" aria-label="Stage implementation status">
                  {(['Implemented','Prototype','Planned'] as const).map(status => <span key={status}><StatusIcon status={status} />{status}</span>)}
                </div>
              </header>
              <WorkflowSimulation key={currentProject.id} projectId={currentProject.id} projectName={currentProject.name} nodes={currentNodes} />
              <p className="architecture-flow-note">Illustrative process animation — no live requests, real data or verified execution results. Stage statuses follow the portfolio documentation.</p>
            </div>
          </dialog>
        )}
      </div>
    </section>
  );
};
