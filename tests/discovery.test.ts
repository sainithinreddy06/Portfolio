import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialPortfolioContent } from '../src/content/portfolioData';
import { publicProjectPages, sitemapXml, llmsText, projectMetadata, siteOrigin } from '../server/discovery';

test('discovery only lists visible published project routes and escapes markup', () => {
  const project = initialPortfolioContent.projects[0];
  const content = { projects: [{ ...project, id: 'allowed', caseStudySlug: 'allowed', name: 'A < B & C' },
    { ...project, id: 'hidden', caseStudySlug: 'hidden', visible: false },
    { ...project, id: 'unsafe', caseStudySlug: '../admin' }], caseStudies: {} };
  const pages = publicProjectPages(content);
  assert.equal(pages.length, 1);
  assert.equal(pages[0].path, '/work/allowed');
  assert.ok(sitemapXml(pages.map(page => page.path)).includes(siteOrigin + '/work/allowed'));
  assert.doesNotMatch(llmsText(pages), /hidden|\/admin/);
  const html = projectMetadata(readFileSync('index.html', 'utf8'), pages[0]);
  assert.match(html, /<title>A &lt; B &amp; C \| Portfolio<\/title>/);
  assert.ok(html.includes('property="og:url" content="' + siteOrigin + '/work/allowed"'));
  assert.ok(html.includes('rel="canonical" href="' + siteOrigin + '/work/allowed"'));
});
