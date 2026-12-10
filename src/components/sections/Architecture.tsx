import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import type { ArchitectureDiagramNode } from '../../content/types';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { ArrowRight, CheckCircle2, Clock, Cpu, X, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Monitor, Database, MapPin, Server, FileCheck, BookOpen, Layers, Cloud } from 'lucide-react';
import { describeStage, nextWorkflowTick } from './architectureSimulation';
import { ProjectCover } from './SelectedWork';

function StatusIcon({ status }: { status: ArchitectureDiagramNode['status'] }) {
  if (status === 'Implemented') return <CheckCircle2 size={14} className="text-[var(--color-success)]" aria-hidden="true" />;
  if (status === 'Prototype') return <Cpu size={14} className="text-[var(--accent-secondary)]" aria-hidden="true" />;
  return <Clock size={14} className="text-[var(--text-muted)]" aria-hidden="true" />;
}

function StageMachine({ label, active }: { label: string; active: boolean }) {
  const Icon = /portal|client|application|component layer/i.test(label) ? Monitor
    : /ledger|database|mongodb|sync/i.test(label) ? Database
    : /map|gps|geospatial|place/i.test(label) ? MapPin
    : /policy|audit|advisories/i.test(label) ? FileCheck
    : /service|backend|fastapi/i.test(label) ? Server
    : /learning|recharts/i.test(label) ? BookOpen
    : /outbox|cloud/i.test(label) ? Cloud
    : /processing/i.test(label) ? Layers : Cpu;
  return <span className="architecture-machine" data-machine-active={active} aria-hidden="true">
    <svg viewBox="0 0 160 106" focusable="false">
      <path d="M12 64L80 31L148 64V75L80 106L12 75Z" className="architecture-machine-side"/>
      <path d="M12 64L80 31L148 64L80 95Z" className="architecture-machine-top"/>
      <path d="M27 64L80 39L133 64L80 89Z" className="architecture-machine-trace"/>
      <path d="M49 29L80 14L111 29V61L80 77L49 61Z" className="architecture-machine-body"/>
      <path d="M49 29L80 14L111 29L80 45Z" className="architecture-machine-top"/>
      <path d="M80 45V77M49 61L80 77L111 61" className="architecture-machine-trace"/>
      <path d="M49 29L80 45V77L49 61Z" className="architecture-machine-face"/>
      <g className="architecture-machine-activity"><path d="M18 64L80 94L142 64M49 29L80 14L111 29" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="8 9"/></g>
    </svg>
    <span className="architecture-machine-icon"><Icon size={30} strokeWidth={1.5}/></span>
  </span>;
}

function WorkflowSimulation({ projectId, projectName, nodes }: { projectId: string; projectName: string; nodes: ArchitectureDiagramNode[] }) {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(() => !document.hidden);
  const count = nodes.length;
  const activeIndex = Math.min(Math.floor(tick / 2), Math.max(0, count - 1));
  const transferring = tick % 2 === 1;
  const running = playing && visible && count > 1;
  const active = nodes[activeIndex];
  const detail = active ? describeStage(projectId, active) : null;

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
    const timer = window.setTimeout(() => setTick(value => nextWorkflowTick(value,count)), transferring ? 1000 : 2600);
    return () => window.clearTimeout(timer);
  }, [running, tick, count, transferring]);

  function selectStage(index: number) {
    setPlaying(false);
    setTick(Math.max(0,Math.min(count-1,index))*2);
  }

  if (!active || !detail) return <p className="text-sm text-[var(--text-secondary)]">No architecture stages have been documented for this project yet.</p>;
  return <div className="architecture-simulation" data-running={running} data-project={projectId}>
    <div className="architecture-playbar">
      <div><span className="architecture-simulation-label">WORKFLOW SIMULATION</span><strong>{transferring ? 'Transferring to next stage' : active.label}</strong></div>
      <div className="architecture-player-controls">
        <button type="button" aria-label="Restart workflow" onClick={() => setTick(0)}><RotateCcw size={17}/></button>
        <button type="button" aria-label="Previous stage" disabled={activeIndex===0} onClick={() => selectStage(activeIndex-1)}><ChevronLeft size={18}/></button>
        <button type="button" className="architecture-play-toggle" disabled={count<2} onClick={() => setPlaying(value => !value)}>{playing ? <Pause size={17}/> : <Play size={17}/>} {playing ? 'Pause' : 'Play'}</button>
        <button type="button" aria-label="Next stage" disabled={activeIndex===count-1} onClick={() => selectStage(activeIndex+1)}><ChevronRight size={18}/></button>
        <span className="architecture-stage-counter">{activeIndex+1} / {count}</span>
      </div>
    </div>
    <div className="architecture-progress" aria-hidden="true">{nodes.map((node,i) => <span key={node.id} data-progress={i===activeIndex?'active':i<activeIndex?'passed':'waiting'}/>)}</div>
    <div className="architecture-simulation-layout">
    <div className="architecture-flow-board">
      <div className="architecture-flow-caption"><span>SIMULATED DATA PATH</span><span>Select any component to inspect it</span></div>
      <ol className="architecture-flow" aria-label={projectName+' architecture stages'}>
        {nodes.map((node,index) => {
          const row = Math.floor(index/3);
          const column = row%2===0 ? index%3+1 : 3-index%3;
          const direction = index===count-1 ? 'end' : index%3===2 ? 'down' : row%2===0 ? 'right' : 'left';
          const mobileRow = Math.floor(index/2);
          const mobileColumn = mobileRow%2===0 ? index%2+1 : 2-index%2;
          const mobileDirection = index===count-1 ? 'end' : index%2===1 ? 'down' : mobileRow%2===0 ? 'right' : 'left';
          return <li key={node.id} className="architecture-flow-step" data-direction={direction} data-mobile-direction={mobileDirection} data-stage-state={index===activeIndex?'active':index<activeIndex?'passed':'waiting'} data-transfer={transferring && index===activeIndex} style={{'--flow-row':row+1,'--flow-column':column,'--mobile-row':mobileRow+1,'--mobile-column':mobileColumn} as React.CSSProperties}>
            <button type="button" className="architecture-flow-node" aria-pressed={index===activeIndex} onClick={() => selectStage(index)}>
              <span className="architecture-flow-meta"><span className="architecture-flow-number">{String(index+1).padStart(2,'0')}</span><span className="architecture-flow-status"><StatusIcon status={node.status}/>{node.status}</span></span>
              <StageMachine label={node.label} active={index===activeIndex}/>
              <strong className="architecture-node-title">{node.label}</strong>
              {index===activeIndex && <span className="architecture-node-phase">{transferring?'TRANSFERRING':running?'PROCESSING':'SELECTED'}</span>}
            </button>
            {direction!=='end' && <span className="architecture-flow-connector" aria-hidden="true">
              <ArrowRight size={16}/>
              {transferring && index===activeIndex && <span className="architecture-data-packet"/>}
            </span>}
          </li>;
        })}
      </ol>
    </div>
    <section className="architecture-inspector" aria-label="Selected stage details">
      <div className="architecture-inspector-heading"><span className="architecture-simulation-label">STAGE {String(activeIndex+1).padStart(2,'0')} / INSPECT COMPONENT</span><span className="architecture-flow-status"><StatusIcon status={active.status}/>{active.status}</span></div>
      <h4>{active.label}</h4><p>{detail.role}</p>
      <dl className="architecture-inspector-io"><div><dt>Input</dt><dd>{detail.input}</dd></div><div><dt>Responsibility</dt><dd>{active.sublabel || active.label}</dd></div><div><dt>Output</dt><dd>{detail.output}</dd></div></dl>
      <p className="architecture-inspector-note">{active.status==='Planned'?'This stage is planned, not an implemented service.':active.status==='Prototype'?'This stage represents a prototype capability, not a production guarantee.':'Implemented status is taken from the portfolio documentation, not a new runtime verification.'}</p>
    </section>
    </div>
  </div>;
}

export const Architecture: React.FC = () => {
  const { content } = usePortfolio();
  const architectureProjects = content.projects.filter(p => p.hasArchitecture && p.architectureFlow);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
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

  return (
    <section id="architecture" aria-label="System Architecture" className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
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
              <p className="architecture-flow-note">Illustrative playback of the documented stage order, not live requests or a verified runtime trace. Prototype and planned stages do not imply production deployment.</p>
            </div>
          </dialog>
        )}
      </div>
    </section>
  );
};
