import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { downloadResume, getResumeFileUrl } from '../../utils/resumeManager';

// Irregular triangular meshes follow a curved band, leaving the upper center open.
function buildResumeMesh(layer: number) {
  const columns = 25, rows = 7;
  const noise = (n: number) => {
    const value = Math.sin(n * 127.1 + layer * 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const nodes = Array.from({ length: columns * rows }, (_, i) => {
    const col = i % columns, row = Math.floor(i / columns);
    const u = col / (columns - 1);
    const center = 270 + 110 * Math.sin(u * Math.PI * 2 - .5);
    const spread = 35 + 110 * Math.pow(Math.abs(2 * u - 1), 1.5);
    return {
      x: -30 + u * 1260 + (noise(i * 3 + 1) - .5) * 36,
      y: center + (row / (rows - 1) * 2 - 1) * spread + (noise(i * 3 + 2) - .5) * 35 + layer * 22,
      r: layer === 0 ? 1.5 + noise(i * 3 + 3) * 1.9 : 2 + noise(i * 3 + 3) * 3,
    };
  });
  const edges: string[] = [];
  nodes.forEach((p, i) => {
    const col = i % columns, row = Math.floor(i / columns);
    const neighbors = [
      col < columns - 1 ? i + 1 : -1,
      row < rows - 1 ? i + columns : -1,
      row < rows - 1 && col < columns - 1 ? i + columns + 1 : -1,
    ];
    for (const j of neighbors) {
      if (j < 0 || noise(i * 19 + j) < .14) continue;
      const q = nodes[j];
      edges.push(`M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
    }
  });
  return { nodes, path: edges.join(' ') };
}
const resumeMeshes = [buildResumeMesh(1), buildResumeMesh(0)];

function ResumeNetwork() {
  return <svg className="resume-network" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    {resumeMeshes.map(({ nodes, path }, layer) => <g key={layer} className={layer === 0 ? 'resume-network-distant' : 'resume-network-near'}>
      <path d={path} fill="none" stroke="var(--resume-network-ink)" strokeWidth={layer === 0 ? 1.2 : .85} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {nodes.map(({x,y,r},i) => <circle key={i} cx={x} cy={y} r={r} fill="var(--resume-network-ink)" />)}
    </g>)}
  </svg>;
}

export const ResumeSection: React.FC = () => {
  const { content } = usePortfolio();
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  useEffect(() => {
    const element = section.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const resume = content.profile.resume;
  const resumeFileUrl = getResumeFileUrl(content);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDownloading(true);
    try {
      await downloadResume(content);
    } finally {
      setTimeout(() => setIsDownloading(false), 800);
    }
  };

  return (
    <section
      id="resume"
      ref={section}
      data-network-motion={inView && !motionPaused}
      aria-label="Resume"
      className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <ResumeNetwork />
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <EngineeringModeBadge
            componentName="ResumeSection"
            notes="Original Resume PDF"
            className="mb-3"
          />
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              07 / RESUME
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Original Resume
          </h2>
          <div className="border-b border-dashed border-[var(--border-subtle)] my-2 w-full" />
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl">
            View or download my original resume.
          </p>
          <button type="button" className="resume-network-toggle" onClick={() => setMotionPaused(value => !value)}>{motionPaused ? 'Resume background motion' : 'Pause background motion'}</button>
        </div>

        <div className="p-0 sm:p-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--accent-primary)] shrink-0 shadow-xs">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  Sai Nithin Reddy — Resume
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Chaitanya Bharathi Institute of Technology (CBIT)
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Computer Science &amp; Engineering
                  {typeof content.profile.cgpa === 'number' && ` · CGPA: ${content.profile.cgpa.toFixed(2)}`}
                </p>
                {resume.isAvailable === false && (
                  <p role="status" className="text-xs text-[var(--text-secondary)] mt-1">
                    The original resume PDF is currently unavailable.
                  </p>
                )}
              </div>
            </div>

            {resume.isAvailable !== false && <div className="flex flex-wrap items-center gap-3">
              <a
                href={resumeFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View original resume PDF in a new tab"
                className="px-5 py-2.5 rounded-sm bg-[var(--text-primary)] text-[var(--bg-primary)] font-mono text-xs tracking-wider uppercase font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-xs cursor-pointer focus-visible:outline-hidden"
              >
                <ExternalLink className="w-4 h-4" />
                <span>VIEW RESUME</span>
              </a>

              <button
                onClick={handleDownload}
                disabled={isDownloading}
                aria-label="Download original resume PDF"
                className="px-5 py-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--text-primary)] text-[var(--text-primary)] font-mono text-xs tracking-wider uppercase font-semibold transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-hidden shadow-xs disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-[var(--color-success)]" />
                <span>{isDownloading ? 'DOWNLOADING...' : 'DOWNLOAD RESUME'}</span>
              </button>
            </div>}
          </div>
        </div>
      </div>
    </section>
  );
};
