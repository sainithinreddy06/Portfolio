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
  const result = html.replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeMarkup(page.title) + '</title>')
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, () => '<link rel="canonical" href="' + escapeMarkup(url) + '" />');
  const metadata = new Map([
    ['description', page.description], ['og:description', page.description],
    ['og:title', page.title], ['og:url', url],
    ['twitter:description', page.description], ['twitter:title', page.title],
  ]);
  return result.replace(/<meta\s+(name|property)="([^"]+)"\s+content="([^"]*)"\s*\/?>/g,
    (tag, attribute, key, original) => {
      const value = metadata.get(key);
      if (value === undefined) return tag;
      return '<meta ' + attribute + '="' + key + '" content="' + escapeMarkup(value) + '" data-home-content="' + original + '" />';
    });
}

export function llmsText(pages: ReturnType<typeof publicProjectPages>) {
  return '# Portfolio\n\n> Personal software engineering portfolio with project case studies and demonstrations.\n\n' +
    '## Main pages\n\n- [Home](' + siteOrigin + '/): Portfolio overview.\n\n## Project case studies\n\n' +
    pages.map(page => '- [' + page.title.replace(/[^\p{L}\p{N} .|_-]/gu, '') + '](' + siteOrigin + page.path + ')').join('\n') + '\n';
}
