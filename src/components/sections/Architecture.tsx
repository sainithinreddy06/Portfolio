import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import type { ArchitectureDiagramNode } from '../../content/types';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { ArrowDown, ArrowLeft, ArrowRight, CheckCircle2, Clock, Cpu, X } from 'lucide-react';
import { ProjectCover } from './SelectedWork';

function StatusIcon({ status }: { status: ArchitectureDiagramNode['status'] }) {
  if (status === 'Implemented') return <CheckCircle2 size={14} className="text-[var(--color-success)]" aria-hidden="true" />;
  if (status === 'Prototype') return <Cpu size={14} className="text-[var(--accent-secondary)]" aria-hidden="true" />;
  return <Clock size={14} className="text-[var(--text-muted)]" aria-hidden="true" />;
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
              <div className="architecture-flow-board">
                <div className="architecture-flow-caption"><span>DOCUMENTED WORKFLOW</span><span>Follow the numbered arrows</span></div>
                {currentNodes.length > 0 ? <ol className="architecture-flow" aria-label={currentProject.name + ' architecture stages'}>
                  {currentNodes.map((node, index) => {
                    const row = Math.floor(index / 3);
                    const column = row % 2 === 0 ? index % 3 + 1 : 3 - index % 3;
                    const direction = index === currentNodes.length - 1 ? 'end' : index % 3 === 2 ? 'down' : row % 2 === 0 ? 'right' : 'left';
                    return <li key={node.id} className="architecture-flow-step" data-direction={direction} style={{
                      '--flow-row': row + 1,
                      '--flow-column': column,
                      '--stage-delay': Math.min(index,12)*85+'ms',
                    } as React.CSSProperties}>
                      <div className="architecture-flow-node">
                        <div className="architecture-flow-meta">
                          <span className="architecture-flow-number">{String(index+1).padStart(2,'0')}</span>
                          <span className="architecture-flow-status" data-status={node.status}><StatusIcon status={node.status} />{node.status}</span>
                        </div>
                        <h4>{node.label}</h4>
                        {node.sublabel && <p>{node.sublabel}</p>}
                      </div>
                      {direction !== 'end' && <span className="architecture-flow-connector" aria-hidden="true">
                        {direction === 'left' ? <ArrowLeft size={22} /> : direction === 'down' ? <ArrowDown size={22} /> : <ArrowRight size={22} />}
                      </span>}
                    </li>;
                  })}
                </ol> : <p className="text-sm text-[var(--text-secondary)]">No architecture stages have been documented for this project yet.</p>}
              </div>
              <p className="architecture-flow-note">High-level documented workflow. Prototype and planned stages do not imply a verified production deployment.</p>
            </div>
          </dialog>
        )}
      </div>
    </section>
  );
};
