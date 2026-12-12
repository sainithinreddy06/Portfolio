import React from 'react';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../../content/types';
import { getProjectVideo } from '../../content/projectVideo';
import { Github } from '../common/SocialIcons';
import { ExternalLink, Award } from 'lucide-react';
import { ProjectVideo } from './ProjectVideoPlayer';
export { ProjectVideo } from './ProjectVideoPlayer';

const projectLinkClass = 'inline-flex min-h-11 items-center gap-1 sm:gap-2 px-1 text-xs font-mono font-medium tracking-wider text-[var(--accent-primary)] hover:underline transition-colors cursor-pointer';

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
      data-has-video={showVideo}
      className={`group w-full ${showVideo ? 'max-w-[1090px]' : 'max-w-[1000px]'} mx-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] transition-colors duration-200 hover:border-[var(--accent-primary)]/30`}
    >
      <div className="p-4 sm:p-6 md:p-8 space-y-0">
        {/* ---- Header: number + name + category + status ---- */}
        <div className="project-masthead text-center space-y-1">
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
          <div className="flex flex-wrap items-center gap-x-3 md:justify-end md:max-w-[50%]">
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
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to={`/work/${project.caseStudySlug || project.id}`}
                data-cursor="case-study"
                className={projectLinkClass}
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
                  className={projectLinkClass}
                  aria-label={`View source repository for ${project.name} on GitHub`}
                >
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  <span>GITHUB REPO</span>
                  <span aria-hidden="true" className="text-[11px]">&#8599;</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
