import type { PortfolioContent } from '../src/content/types';
import { projectVideoError, isGalleryPosterUrl } from '../src/content/projectVideo.ts';

export function isSafeAssetUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) return false;
  if (value === '#resume-view') return true;
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

export function isPortfolioContent(value: any): value is PortfolioContent {
  if (!value || !value.profile || !Array.isArray(value.projects) || !Array.isArray(value.timeline) || !Array.isArray(value.skillCategories) || !value.caseStudies || typeof value.caseStudies !== 'object' || Array.isArray(value.caseStudies)) return false;
  const p = value.profile;
  if ((p.photo && typeof p.photo !== 'object') || (p.resume && typeof p.resume !== 'object')) return false;
  if (!p.photo || !p.resume || !Array.isArray(p.aboutText) || !p.aboutText.every((s: unknown) => typeof s === 'string')) return false;
  if (!['name', 'wordmark', 'positioning', 'headline', 'supportingCopy', 'institution', 'degree', 'batchPeriod', 'email', 'githubUrl', 'linkedinUrl', 'currentLearningDirection'].every(k => typeof p[k] === 'string')) return false;
  if (p.currentYear !== undefined && typeof p.currentYear !== 'string') return false;
  if (p.cgpa !== undefined && p.cgpa !== null && (typeof p.cgpa !== 'number' || !Number.isFinite(p.cgpa) || p.cgpa < 0 || p.cgpa > 10)) return false;
  if (!isSafeAssetUrl(p.photo.url) || !isSafeAssetUrl(p.resume.fileUrl)) return false;
  if (![p.githubUrl, p.linkedinUrl, p.leetcodeUrl].every(url => !url || isSafeAssetUrl(url))) return false;
  if (!value.skillCategories.every((c: any) => typeof c?.title === 'string' && Array.isArray(c.skills) && c.skills.every((s: any) => typeof s?.name === 'string'))) return false;
  if (!value.timeline.every((e: any) => e && ['id', 'role', 'organization', 'period', 'type'].every(k => typeof e[k] === 'string'))) return false;
  if (!Object.values(value.caseStudies).every((study: any) => study && (!study.repoUrl || isSafeAssetUrl(study.repoUrl)) &&
    ['architectureFlow', 'technicalDecisions', 'challenges', 'lessons', 'futureWork', 'stack'].every(key => Array.isArray(study[key])))) return false;
  return value.projects.every((project: any) => project && (project.visible === undefined || typeof project.visible === 'boolean') && (!project.deploymentInfo || isSafeAssetUrl(project.deploymentInfo.url)) && typeof project.id === 'string' && typeof project.name === 'string' && project.name.trim() && typeof project.description === 'string' && Array.isArray(project.stack) && project.stack.every((s: unknown) => typeof s === 'string') && Array.isArray(project.features) && [project.githubUrl, project.liveUrl].every(url => !url || isSafeAssetUrl(url)) && (project.galleryPoster === undefined || isGalleryPosterUrl(project.galleryPoster)) && !projectVideoError(project));
}

const textList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(entry => typeof entry === 'string');

const textFields = (value: any, keys: string[]) =>
  value && typeof value === 'object' && keys.every(key => typeof value[key] === 'string');

const optionalText = (value: any, keys: string[]) =>
  keys.every(key => value[key] === undefined || typeof value[key] === 'string');

const diagramNode = (node: any) =>
  textFields(node, ['id', 'label', 'status']) && optionalText(node, ['sublabel']);

export function validEditorContent(value: unknown): value is PortfolioContent {
  if (!isPortfolioContent(value)) return false;
  return typeof value.profile.resume.isAvailable === 'boolean' &&
    value.projects.every(project =>
      project.features.every(f => textFields(f, ['name', 'status']) && optionalText(f, ['note'])) &&
      optionalText(project, ['tagline', 'summary', 'category', 'caseStudySlug']) &&
      (!project.architectureFlow || (textFields(project.architectureFlow, ['title', 'summary']) &&
        Array.isArray(project.architectureFlow.nodes) && project.architectureFlow.nodes.every(diagramNode)))) &&
    Object.values(value.caseStudies).every(study =>
      textFields(study, ['title', 'overview']) && study.architectureFlow.every(diagramNode) &&
      study.technicalDecisions.every(item => textFields(item, ['decision', 'rationale'])) &&
      study.futureWork.every(item => textFields(item, ['item', 'status'])) &&
      [study.challenges, study.lessons, study.stack].every(textList));
}

export function isResumeChange(change: any): boolean {
  if (!textFields(change, ['id', 'category', 'action'])) return false;
  const input = change.incomingValue;
  switch (change.category) {
    case 'skill': return change.action === 'add' && typeof input === 'string' && input.trim().length > 0;
    case 'profile': return change.action === 'update' && typeof input === 'string' &&
      ['profile-email-update', 'profile-positioning-update'].includes(change.id);
    case 'experience': return change.action === 'add' && textFields(input, ['id', 'role', 'organization', 'period', 'type']);
    case 'project':
      if (change.action === 'update') return textList(input);
      return change.action === 'add' && textFields(input, ['name', 'description']) &&
        (!input.stack || textList(input.stack)) && [input.githubUrl, input.liveUrl].every(url => !url || isSafeAssetUrl(url));
    default: return false;
  }
}
