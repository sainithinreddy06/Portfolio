import React from 'react';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../../content/types';
import { getProjectVideo } from '../../content/projectVideo';
import { Github } from '../common/SocialIcons';
import { ExternalLink, Award } from 'lucide-react';
import { ProjectVideo } from './ProjectVideoPlayer';
export { ProjectVideo } from './ProjectVideoPlayer';

export interface ProjectShowcaseProps {
  project: ProjectItem;
  projectNumber: string;
  isLearningExperiment?: boolean;
  liveDemoUrl?: string;
  showPosterStatus?: boolean;
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  project,
  projectNumber,
  isLearningExperiment = false,
  liveDemoUrl,
  showPosterStatus = false,
}) => {
  const categoryLabel = project.category
    ? project.category.toUpperCase()
    : project.status === 'Research'
    ? 'RESEARCH'
    : project.stack.some((s) => /scikit|learn|ml|ai|yolo|pytorch|vision/i.test(s))
    ? 'AI / ML'
    : 'FULL STACK';

  const displayedStatus = isLearningExperiment || project.id.toLowerCase() === 'tapas'
    ? 'Prototype'
    : project.isArchived
    ? 'Archived'
    : project.status;

  const showVideo = Boolean(getProjectVideo(project));

  return (
    <article
      data-cursor="project"
      data-project-id={project.id.toLowerCase()}
      className={`group w-full ${showVideo ? 'max-w-[1090px]' : 'max-w-[1000px]'} mx-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] transition-colors duration-200 hover:border-[var(--accent-primary)]/30`}
    >
      <div className="p-4 sm:p-6 md:p-8 space-y-0">
        {/* ---- Header: number + name + category + status ---- */}
        <div className={`project-masthead text-center space-y-1 ${showVideo ? 'project-has-video' : 'project-illustrated'}`}>
          <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors select-none">
            {projectNumber}
          </span>
          <h3 className="text-2xl sm:text-[28px] break-words font-bold text-[var(--text-primary)] tracking-tight leading-snug">
            {project.name}
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-mono tracking-wider uppercase text-[var(--text-secondary)] font-medium">
              {categoryLabel}
            </span>
            <span className="text-[var(--text-muted)] text-[10px]" aria-hidden="true">&middot;</span>
            {project.achievementBadge ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono tracking-wider uppercase text-[var(--color-warning)] font-medium">
                <Award className="w-3 h-3 shrink-0" />
                <span>{project.achievementBadge}</span>
              </span>
            ) : (
              <span className={`text-[11px] font-mono tracking-wider uppercase ${displayedStatus === 'Archived' ? 'text-[var(--text-muted)]' : 'text-[var(--accent-secondary)]'}`}>
                {displayedStatus}
              </span>
            )}
          </div>
          {isLearningExperiment && (
            <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Exploratory prototype &middot; not production software
            </p>
          )}
          <div className="project-artwork" aria-hidden="true">
            <div className="project-artwork-frame">
            <svg className="project-mark" viewBox="0 0 128 88" fill="none" stroke="currentColor" strokeWidth="1.5" focusable="false">
            {project.id.toLowerCase() === 'pravaah' ? (
              <><rect x="11" y="26" width="27" height="36" rx="2" /><path d="M17 35h15M17 42h15M17 49h10M38 44h20m0-20v40m0-40h18m-18 40h18" /><rect x="76" y="14" width="41" height="20" rx="2" /><rect x="76" y="54" width="41" height="20" rx="2" /><path d="m85 24 4 4 8-8m-12 44 4 4 8-8" /></>
            ) : project.id.toLowerCase() === 'tapas' ? (
              <><path d="M8 48c15-32 39-39 70-35 24 3 38 11 42 27s-12 35-36 38C49 82 6 75 8 48Z" /><path d="M24 48c8-21 32-28 53-24 21 3 32 14 26 27-6 15-32 20-51 16S17 65 24 48Z" /><path d="M41 49c7-12 20-17 35-14s19 12 10 18-28 7-40 3Z" /><circle cx="68" cy="45" r="4" /></>
            ) : project.id.toLowerCase() === 'surestep' ? (
              <><path d="m8 70 36-51 19 27 15-21 42 45H8Z" /><path d="m32 36 12-17 12 17m13 1 9-12 13 14" /><path strokeDasharray="4 4" d="M14 67c20-9 25-27 47-19 17 6 20-13 31-9" /><circle cx="92" cy="39" r="3" /></>
            ) : project.id.toLowerCase() === 'traffiq' ? (
              <><path d="M9 13h41v26h69M9 74h41V48h69M87 8v69M9 39h30v10H9" /><path strokeDasharray="4 4" d="M16 20h25v24h72M16 67h25V44" /><circle cx="87" cy="44" r="8" /><circle cx="50" cy="44" r="4" /></>
            ) : project.id.toLowerCase() === 'vidyavistaar' ? (
              <><path d="M64 20C47 8 25 13 10 19v53c16-6 39-10 54 1 15-11 38-7 54-1V19c-15-6-37-11-54 1Z M64 20v53M20 31c12-4 24-4 34 0m-34 12c12-4 24-4 34 0m20-12c10-4 22-4 34 0m-34 12c10-4 22-4 34 0" /></>
            ) : (
              <><rect x="10" y="18" width="108" height="52" rx="2" /><path d="M10 29h108M40 40l-12 10 12 10m48-20 12 10-12 10m-20-22-8 24" /></>
            )}
            </svg>
            </div>
            <span className="project-artwork-caption">PROJECT CONCEPT / {project.name}</span>
          </div>
        </div>

        {/* ---- Optional Video ---- */}
        {showVideo && (
          <div className="pt-4 sm:pt-4">
            <ProjectVideo key={[project.videoUrl, project.videoMimeType, project.videoPoster, project.videoCaptions].join()} project={project} showPosterStatus={showPosterStatus} />
          </div>
        )}

        {/* ---- Description ---- */}
        <div className={`text-center ${showVideo ? 'pt-6' : 'pt-4 sm:pt-5'}`}>
          <p className="text-[15px] sm:text-base break-words text-[var(--text-secondary)] leading-relaxed font-sans max-w-[700px] mx-auto">
            {project.description || project.summary}
          </p>
        </div>

        {/* ---- Footer: tech tags left, links right ---- */}
        <div className="pt-6 sm:pt-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
          {/* Tech tags */}
          {project.stack && project.stack.length > 0 && (
            <div className="min-w-0 flex-1"><h4 className="text-xs font-mono text-[var(--text-secondary)] mb-2">TOOLS USED</h4><div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="max-w-full break-words px-2 py-0.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[10px] font-mono tracking-wide text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div></div>
          )}

          {/* Links */}
          <div className="flex flex-wrap items-center gap-3 md:justify-end md:max-w-[45%]">
            {liveDemoUrl && (
              <a
                href={liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 px-1 text-xs font-mono font-medium tracking-wider text-[var(--color-success)] hover:underline transition-colors cursor-pointer"
                aria-label={`Open live demo for ${project.name}`}
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>LIVE DEMO</span>
                <span aria-hidden="true" className="text-[11px]">&#8599;</span>
              </a>
            )}
            <Link
              to={`/work/${project.caseStudySlug || project.id}`}
              data-cursor="case-study"
              className="inline-flex min-h-11 items-center gap-2 px-1 text-xs font-mono font-medium tracking-wider text-[var(--accent-primary)] hover:underline transition-colors cursor-pointer"
              aria-label={`Detailed case study for ${project.name}`}
            >
              <span>CASE STUDY</span>
              <span aria-hidden="true" className="text-[11px]">&#8599;</span>
            </Link>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 px-1 text-xs font-mono tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                aria-label={`View source repository for ${project.name} on GitHub`}
              >
                <Github className="w-3.5 h-3.5 shrink-0" />
                <span>CODE</span>
                <span aria-hidden="true" className="text-[11px] text-[var(--text-muted)]">&#8599;</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
