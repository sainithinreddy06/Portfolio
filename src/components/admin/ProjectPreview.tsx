import React from 'react';
import type { ProjectItem } from '../../content/types';
import { ProjectShowcase } from '../sections/ProjectShowcase';

export const ProjectPreview: React.FC<{ project: ProjectItem; number?: string }> = ({ project, number = '01' }) => (
  <div className="space-y-3">
    <p className="text-xs font-mono text-[var(--text-secondary)]">Draft showcase preview</p>
    <ProjectShowcase project={project} projectNumber={number} liveDemoUrl={project.liveUrl} showPosterStatus />
  </div>
);
