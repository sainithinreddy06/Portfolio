import type { PortfolioContent } from '../src/content/types';

export const siteOrigin = 'https://sai-nithin-portfolio.onrender.com';

export function publicProjectPages(content: Pick<PortfolioContent, 'projects' | 'caseStudies'>) {
  const pages = new Map<string, { path: string; title: string; description: string }>();
  for (const project of content.projects) {
    if (project.visible === false || project.isUnavailable || project.isArchived) continue;
    const slug = project.caseStudySlug || project.id;
    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) continue;
    const study = Object.hasOwn(content.caseStudies, slug) ? content.caseStudies[slug] : undefined;
    const path = '/work/' + slug;
    pages.set(path, {
      path,
      title: (study?.title || project.name) + ' | Portfolio',
      description: (study?.overview || project.tagline || project.description || project.name).replace(/\s+/g, ' ').trim().slice(0, 160),
    });
  }
  return [...pages.values()];
}

const escapeMarkup = (value: string) => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character] || character));

export function sitemapXml(paths: string[]) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    [...new Set(['/', ...paths])].map(path => '  <url><loc>' + escapeMarkup(siteOrigin + path) + '</loc></url>').join('\n') +
    '\n</urlset>\n';
}

export function projectMetadata(html: string, page: ReturnType<typeof publicProjectPages>[number]) {
  const url = siteOrigin + page.path;
  const replaceMeta = (source: string, attribute: string, key: string, value: string) =>
    source.replace(new RegExp('<meta\\s+' + attribute + '="' + key + '"\\s+content="([^"]*)"\\s*/?>'), (_tag, original: string) =>
      '<meta ' + attribute + '="' + key + '" content="' + escapeMarkup(value) + '" data-home-content="' + original + '" />');
  let result = html.replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeMarkup(page.title) + '</title>')
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, () => '<link rel="canonical" href="' + escapeMarkup(url) + '" />');
  for (const [attribute, key, value] of [
    ['name', 'description', page.description],
    ['property', 'og:description', page.description],
    ['property', 'og:title', page.title],
    ['property', 'og:url', url],
    ['name', 'twitter:description', page.description],
    ['name', 'twitter:title', page.title],
  ]) result = replaceMeta(result, attribute, key, value);
  return result;
}

export function llmsText(pages: ReturnType<typeof publicProjectPages>) {
  return '# Portfolio\n\n> Personal software engineering portfolio with project case studies and demonstrations.\n\n' +
    '## Main pages\n\n- [Home](' + siteOrigin + '/): Portfolio overview.\n\n## Project case studies\n\n' +
    pages.map(page => '- [' + page.title.replace(/[^\p{L}\p{N} .|_-]/gu, '') + '](' + siteOrigin + page.path + ')').join('\n') + '\n';
}
