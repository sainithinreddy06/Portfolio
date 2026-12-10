import React, { useMemo, useState, useEffect } from 'react';
import { initialPortfolioContent, usePortfolio } from '../../content';
import type { ProjectItem } from '../../content/types';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Github } from '../common/SocialIcons';
import { ArrowRight, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ProjectShowcase } from './ProjectShowcase';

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

export const SelectedWork: React.FC = () => {
  const {
    content,
    projects,
    isLoadingProjects,
    projectsError,
    lastSyncedTimestamp,
    refreshServerPortfolio,
    syncWithGitHubNow,
  } = usePortfolio();

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [isLoadingProjectsState, setIsLoadingProjectsState] = useState<boolean>(false);

  useEffect(() => {
    setIsLoadingProjectsState(isLoadingProjects);
  }, [isLoadingProjects]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      await syncWithGitHubNow();
      setSyncFeedback('Projects updated with latest repository metadata.');
      setTimeout(() => setSyncFeedback(null), 4000);
    } catch (err: any) {
      setSyncFeedback(err?.message || 'GitHub sync failed. Showing the last saved project data.');
      setTimeout(() => setSyncFeedback(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const learningExperiments = useMemo(
    () => projects.filter((project) => learningExperimentIds.has(project.id.toLowerCase()) || project.category?.trim().toUpperCase() === 'LEARNING EXPERIMENTS'),
    [projects]
  );
  const featuredProjects = useMemo(
    () => projects.filter((project) => !learningExperimentIds.has(project.id.toLowerCase()) && project.category?.trim().toUpperCase() !== 'LEARNING EXPERIMENTS' && (featuredProjectIds.has(project.id.toLowerCase()) || project.featured === true)),
    [projects]
  );

  // Keep category filters scoped to the curated work section.
  const { categories, categoryCounts } = useMemo(() => {
    const counts: Record<string, number> = { ALL: featuredProjects.length };
    const catsSet = new Set<string>();

    featuredProjects.forEach((p) => {
      const cat = p.category
        ? p.category.trim().toUpperCase()
        : p.status === 'Research'
        ? 'RESEARCH'
        : p.stack.some((s) => /scikit|learn|ml|ai|yolo|pytorch|vision/i.test(s))
        ? 'AI / ML'
        : 'FULL STACK';
      catsSet.add(cat);
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const preferredOrder = [
      'AI AGENT',
      'MERN STACK',
      'FULL STACK',
      'WEB3',
      'AI / ML',
      'COMPUTER VISION',
      'RESEARCH',
    ];

    const sortedCategories = Array.from(catsSet).sort((a, b) => {
      const idxA = preferredOrder.indexOf(a);
      const idxB = preferredOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return {
      categories: sortedCategories,
      categoryCounts: counts,
    };
  }, [featuredProjects]);

  // Filter only the featured work; experiments are shown in their own section.
  const filteredProjects = useMemo(() => {
    if (activeCategory === 'ALL') return featuredProjects;
    return featuredProjects.filter((p) => {
      const cat = p.category
        ? p.category.trim().toUpperCase()
        : p.status === 'Research'
        ? 'RESEARCH'
        : p.stack.some((s) => /scikit|learn|ml|ai|yolo|pytorch|vision/i.test(s))
        ? 'AI / ML'
        : 'FULL STACK';
      return cat === activeCategory;
    });
  }, [featuredProjects, activeCategory]);

  const renderProjectShowcases = (items: ProjectItem[], isLearningExperiment = false) => items.map((project, index) => {
    const projectId = project.id.toLowerCase();
    const liveDemoUrl = projectId === 'surestep' ? undefined : project.liveUrl || knownLiveDemoUrls[projectId];
    const projectNumber = String(index + 1).padStart(2, '0');

    // Apply override descriptions where applicable
    const displayedDescription = learningExperimentDescriptions[projectId] || (projectId === 'tapas'
      ? 'A public heat-safety frontend prototype combining place discovery, weather context, nearby map information, and sourced public-health references. Scientific risk layers and official relief inventories depend on separately configured, validated provider data.'
      : null);

    // These five public links are editorial content. Never infer URLs for discovered projects.
    const curatedRepo = featuredProjectIds.has(projectId) || learningExperimentIds.has(projectId)
      ? initialPortfolioContent.projects.find(item => item.id === projectId)?.githubUrl
      : undefined;
    const displayProject = {
      ...project,
      description: displayedDescription ?? project.description,
      githubUrl: curatedRepo || project.githubUrl || content.caseStudies[project.caseStudySlug || project.id]?.repoUrl,
    };

    return (
      <ProjectShowcase
        key={project.id}
        project={displayProject}
        projectNumber={projectNumber}
        isLearningExperiment={isLearningExperiment}
        liveDemoUrl={liveDemoUrl}
      />
    );
  });

  return (
    <section
      id="work"
      aria-label="Selected Work"
      className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <EngineeringModeBadge
              componentName="SelectedWork"
              notes={`${featuredProjects.length} Featured Projects · ${learningExperiments.length} Learning Experiments`}
              className="mb-3"
            />
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
                03 / SELECTED WORK
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              Selected Work
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
              A curated project archive with repository links, implementation notes, and project status labels.
            </p>
          </div>

          {/* Dynamic Category Filter Bar */}
          {categories.length > 1 && (
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] self-start sm:self-auto"
            >
              <button
                type="button"
                aria-pressed={activeCategory === 'ALL'}
                onClick={() => setActiveCategory('ALL')}
                className={`min-h-11 px-3 py-2 rounded-md font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeCategory === 'ALL'
                    ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] font-semibold shadow-xs border border-[var(--border-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
                <span>ALL</span>
                <span className="text-[10px] text-[var(--text-muted)] font-normal">
                  ({categoryCounts.ALL})
                </span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-md font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] font-semibold shadow-xs border border-[var(--border-subtle)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="text-[10px] text-[var(--text-muted)] font-normal">
                    ({categoryCounts[cat] || 0})
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sync Feedback Toast */}
        {syncFeedback && (
          <div role="status" aria-live="polite" className="mb-6 p-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--accent-primary)]/40 text-xs font-mono text-[var(--text-primary)] flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0" />
            <span>{syncFeedback}</span>
          </div>
        )}

        {/* Error State with Graceful Fallback */}
        {projectsError && (
          <div role="alert" className="mb-6 p-3 rounded-lg bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30 text-xs font-mono text-[var(--color-warning)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Offline or network notice: displaying cached repository snapshot.</span>
            </div>
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="min-h-11 px-2 inline-flex items-center underline hover:text-[var(--text-primary)] text-xs cursor-pointer disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State Skeleton */}
        {isLoadingProjects && projects.length === 0 ? (
          <div className="space-y-6 animate-pulse py-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)]/40">
                <div className="h-4 bg-[var(--surface-elevated)] rounded-sm w-1/4 mb-3" />
                <div className="h-3 bg-[var(--surface-elevated)] rounded-sm w-3/4 mb-2" />
                <div className="h-3 bg-[var(--surface-elevated)] rounded-sm w-1/2" />
              </div>
            ))}
          </div>
        ) : isLoadingProjectsState ? (
          <div className="space-y-6 animate-pulse py-8">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)]/40">
                <div className="h-3 bg-[var(--surface-elevated)] rounded-sm w-2/3 mb-2" />
                <div className="h-3 bg-[var(--surface-elevated)] rounded-sm w-1/2 mb-1" />
                <div className="h-3 bg-[var(--surface-elevated)] rounded-sm w-1/3" />
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 && learningExperiments.length === 0 ? (
          /* Empty State */
          <div className="py-20 px-6 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)]/40 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2 font-semibold">
              NO ELIGIBLE REPOSITORIES FOUND
            </p>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto mb-4">
              Synchronize with GitHub using the button below to discover public repositories.
            </p>
            <button
              onClick={handleManualSync}
              className="min-h-11 px-4 py-2.5 rounded-sm bg-[var(--text-primary)] text-[var(--bg-primary)] text-xs font-mono font-medium tracking-wider uppercase inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync GitHub Repositories</span>
            </button>
          </div>
        ) : (
          /* Unified Project Showcase Grid */
          <div className="space-y-8">
            {renderProjectShowcases(filteredProjects)}
          </div>
        )}

        {learningExperiments.length > 0 && (
          <section aria-labelledby="learning-experiments-heading" className="mt-16">
            <div className="mb-5">
              <span className="font-mono text-xs font-semibold tracking-widest text-[var(--text-muted)] uppercase">EXPLORATION / PROTOTYPES</span>
              <h3 id="learning-experiments-heading" className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">Learning Experiments</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl">Smaller experiments and hackathon builds. These are presented as prototypes, not production-ready systems.</p>
            </div>
            <div className="space-y-8">
              {renderProjectShowcases(learningExperiments, true)}
            </div>
          </section>
        )}

        {/* GitHub Synchronization & View All Repositories Footer */}
        <div className="mt-12 pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--text-secondary)]">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-success)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--color-success)]"></span>
            </span>
            <div className="flex items-center gap-2">
              <span>SYNCHRONIZED WITH GITHUB:</span>
              <a
                href="https://github.com/sainithinreddy06"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-primary)] hover:underline font-medium"
              >
                @sainithinreddy06
              </a>
            </div>
            {lastSyncedTimestamp && (
              <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">
                [{new Date(lastSyncedTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]
              </span>
            )}
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              title="Revalidate repository data from GitHub"
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1"
              aria-label="Refresh GitHub repositories"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[var(--accent-primary)]' : ''}`} />
              <span className="text-[10px] sm:hidden">REFRESH</span>
            </button>
          </div>
          <a
            href="https://github.com/sainithinreddy06"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2.5 px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-elevated)] hover:border-[var(--accent-primary)]/60 text-xs font-mono font-semibold tracking-wider text-[var(--text-primary)] transition-all group cursor-pointer shadow-2xs"
          >
            <Github className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
            <span>VIEW ALL REPOSITORIES</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
};
