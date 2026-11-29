import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../../content/types';
import { getProjectVideo } from '../../content/projectVideo';
import { Github } from '../common/SocialIcons';
import { ExternalLink, Award } from 'lucide-react';

let currentlyPlaying: HTMLVideoElement | null = null;
let closeActiveDrive: (() => void) | undefined;

function DriveProjectVideo({ url, name }: { url: string; name: string }) {
  const [opened, setOpened] = useState(false);
  const close = useRef(() => setOpened(false));
  useEffect(() => () => { if (closeActiveDrive === close.current) closeActiveDrive = undefined; }, []);
  return (
    <div className="w-full max-w-[480px] mx-auto space-y-2">
      {opened ? <>
        <iframe src={url} title={`Demonstration of ${name} (Google Drive)`}
          loading="lazy" allowFullScreen allow="fullscreen; autoplay; encrypted-media"
          sandbox="allow-scripts allow-same-origin allow-presentation" referrerPolicy="no-referrer"
          className="w-full aspect-video rounded-lg bg-black border-0" />
        <button type="button" className="text-xs underline" onClick={() => { close.current(); if (closeActiveDrive === close.current) closeActiveDrive = undefined; }}>Close video</button>
        <p className="text-xs text-[var(--text-secondary)]">If playback is unavailable, the file may be private or still processing in Google Drive.</p>
      </> : <button type="button" onClick={() => {
        currentlyPlaying?.pause();
        if (closeActiveDrive !== close.current) closeActiveDrive?.();
        closeActiveDrive = close.current;
        setOpened(true);
      }} className="w-full aspect-video rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] flex flex-col items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]" aria-label={`Load demonstration of ${name} from Google Drive`}>
        <span aria-hidden="true" className="text-3xl">▶</span><span className="text-sm font-medium">Play demonstration</span><span className="text-xs text-[var(--text-secondary)]">Hosted on Google Drive</span>
      </button>}
    </div>
  );
}

export const ProjectVideo: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const media = getProjectVideo(project);
  const ref = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const video = ref.current;
    return () => {
      video?.pause();
      if (currentlyPlaying === video) currentlyPlaying = null;
    };
  }, []);
  if (!media) return null;
  if (media.drivePreview) return <DriveProjectVideo url={media.drivePreview} name={project.name} />;
  return (
    <div className="w-full max-w-[480px] mx-auto">
      <video ref={ref} controls playsInline preload="none"
        aria-label={`Demonstration of ${project.name}`}
        poster={media.poster} crossOrigin={media.captions ? 'anonymous' : undefined}
        className="w-full aspect-video object-contain rounded-lg bg-black focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
        onPlay={() => {
          closeActiveDrive?.();
          closeActiveDrive = undefined;
          if (currentlyPlaying && currentlyPlaying !== ref.current) currentlyPlaying.pause();
          currentlyPlaying = ref.current;
        }}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onCanPlay={() => setLoading(false)}
        onError={() => { setError(true); setLoading(false); }}>
        <source src={media.url} type={media.mime} onError={() => { setError(true); setLoading(false); }} />
        {media.captions && <track kind="captions" src={media.captions} srcLang="en" label="English" default />}
        Your browser does not support HTML5 video.
      </video>
      <p role="status" className="text-sm text-[var(--text-secondary)]">
        {error ? 'Video unavailable. Check your connection and try again later.' : loading ? 'Loading video...' : ''}
      </p>
    </div>
  );
};

export interface ProjectShowcaseProps {
  project: ProjectItem;
  projectNumber: string;
  isLearningExperiment?: boolean;
  liveDemoUrl?: string;
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  project,
  projectNumber,
  isLearningExperiment = false,
  liveDemoUrl,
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
      className="group w-full max-w-[1000px] mx-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] transition-colors duration-200 hover:border-[var(--accent-primary)]/30"
    >
      <div className="p-4 sm:p-6 md:p-8 space-y-0">
        {/* ---- Header: number + name + category + status ---- */}
        <div className="text-center space-y-1">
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
            <ProjectVideo key={[project.videoUrl, project.videoMimeType, project.videoPoster, project.videoCaptions].join()} project={project} />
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
