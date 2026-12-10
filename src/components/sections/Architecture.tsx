import React, { useId, useState } from 'react';
import { usePortfolio } from '../../content';
import type { ArchitectureDiagramNode } from '../../content/types';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { ArrowDown, CheckCircle2, Clock, Cpu, Maximize2, Minimize2 } from 'lucide-react';

export const Architecture: React.FC = () => {
  const { content } = usePortfolio();
  const architectureProjects = content.projects.filter(
    (p) => p.hasArchitecture && p.architectureFlow
  );
  const [activeProjectId, setActiveProjectId] = useState<string>(
    architectureProjects[0]?.id || 'tapas'
  );

  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const diagramId = useId();

  const currentProject =
    architectureProjects.find((p) => p.id === activeProjectId) || architectureProjects[0];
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

  const expanded = Boolean(currentProject && currentProject.id === expandedProjectId);

  const getStatusIcon = (status: ArchitectureDiagramNode['status']) => {
    switch (status) {
      case 'Implemented':
        return <CheckCircle2 className="w-3 h-3 text-[var(--color-success)]" />;
      case 'Prototype':
        return <Cpu className="w-3 h-3 text-[var(--accent-secondary)]" />;
      case 'Planned':
      default:
        return <Clock className="w-3 h-3 text-[var(--text-muted)]" />;
    }
  };

  return (
    <section
      id="architecture"
      aria-label="System Architecture"
      className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <EngineeringModeBadge
            componentName="ArchitectureSection"
            notes="Interactive Exploded System Diagrams · Accessible SVG & HTML Flows"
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
            Select a project and expand its system model to explore the documented execution stages. Planned stages are identified explicitly.
          </p>
        </div>

        {architectureProjects.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8 p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] w-fit">
            {architectureProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={currentProject?.id === p.id}
                onClick={() => { setActiveProjectId(p.id); setExpandedProjectId(null); }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                  activeProjectId === p.id
                    ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}

        {currentProject && currentProject.architectureFlow && (
          <div className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-6 sm:p-8 shadow-xs overflow-hidden">
            <div
              className="absolute inset-0 bg-precision-grid pointer-events-none select-none opacity-50"
              aria-hidden="true"
            />
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-[var(--border-subtle)] mb-8">
                <div>
                  <div className="blueprint-title-block">
                    <span>SCHEMATIC / {currentProject.name}</span>
                    <span>{currentNodes.length} STAGES</span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {currentProject.architectureFlow.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {currentArchitectureSummary}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-mono text-[var(--text-muted)]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-success)]" /> Implemented
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent-secondary)]" /> Prototype
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--text-muted)]" /> Planned
                  </span>
                </div>
              </div>

              {currentNodes.length > 0 ? <>
                <button
                  type="button"
                  className="architecture-model-toggle"
                  aria-expanded={expanded}
                  aria-controls={diagramId}
                  onClick={() => setExpandedProjectId(expanded ? null : currentProject.id)}
                >
                  <svg className="architecture-stack-model" viewBox="0 0 300 230" aria-hidden="true" focusable="false">
                    <path d="M150 8V222" className="architecture-stack-axis" />
                    {Array.from({ length: Math.min(currentNodes.length, 8) }, (_, index) => {
                      const count = Math.min(currentNodes.length, 8);
                      const offset = (count - 1) / 2 - index;
                      return <g key={index} className="architecture-model-layer" style={{ '--stack-y': 110 + offset * 12 + 'px', '--stack-open-y': 110 + offset * 17 + 'px' } as React.CSSProperties}>
                        <path d="M43 0L150 42L257 0V9L150 51L43 9Z" className="architecture-plate-side" />
                        <path d="M43 0L150 -42L257 0L150 42Z" className="architecture-plate-top" />
                        <path d="M84 0L150 -26L216 0L150 26Z" className="architecture-plate-trace" />
                        <path d="M120 0L150 -12L180 0L150 12Z" className="architecture-plate-trace" />
                      </g>;
                    })}
                    <path d="M150 8V27M150 203V222" className="architecture-stack-axis" />
                  </svg>
                  <span className="architecture-model-copy">
                    <span className="architecture-model-kicker">SYSTEM MODEL / {currentNodes.length} STAGES</span>
                    <strong>{currentProject.name}</strong>
                    <span>{currentProject.tagline || currentProject.summary}</span>
                    <span className="architecture-expand-label">
                      {expanded ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
                      {expanded ? 'Collapse architecture' : 'Expand architecture'}
                    </span>
                  </span>
                </button>
                <div id={diagramId} hidden={!expanded}>
                  {expanded && <ol className="architecture-exploded" aria-label={currentProject.name + ' architecture stages'} key={currentProject.id}>
                    {currentNodes.map((node, index) => (
                      <li key={node.id} className="architecture-exploded-step" style={{ '--stage-delay': Math.min(index, 12) * 90 + 'ms' } as React.CSSProperties}>
                        <div className="architecture-exploded-plate" aria-hidden="true">
                          <svg viewBox="0 0 240 100" focusable="false">
                            <path d="M15 43L120 83L225 43V54L120 94L15 54Z" className="architecture-plate-side" />
                            <path d="M15 43L120 3L225 43L120 83Z" className="architecture-plate-top" />
                            <path d="M48 43L120 16L192 43L120 70Z" className="architecture-plate-trace" />
                            <path d="M88 43L120 31L152 43L120 55Z" className="architecture-plate-trace" />
                            <text x="120" y="47" textAnchor="middle" className="architecture-plate-number">{String(index + 1).padStart(2, '0')}</text>
                          </svg>
                          {index < currentNodes.length - 1 && <span className="architecture-stage-connector"><ArrowDown size={16} /></span>}
                        </div>
                        <div className="architecture-stage-detail">
                          <div className="architecture-stage-meta">
                            <span>STAGE {String(index + 1).padStart(2, '0')}</span>
                            <span>{getStatusIcon(node.status)} {node.status}</span>
                          </div>
                          <h4>{node.label}</h4>
                          {node.sublabel && <p>{node.sublabel}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>}
                </div>
              </> : <p className="text-sm text-[var(--text-secondary)]">No architecture stages have been documented for this project yet.</p>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
