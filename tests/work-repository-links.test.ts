import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { initialPortfolioContent, PortfolioProvider } from '../src/content/index.tsx';
import { resolveWorkProject, SelectedWork } from '../src/components/sections/SelectedWork.tsx';
import { ProjectShowcase } from '../src/components/sections/ProjectShowcase.tsx';

test('Each curated project popup retains its own repository and case-study links before the first API response', () => {
  for (const repo of ['PRAVAAH', 'TAPAS', 'SureStep', 'TRAFFIQ', 'VidyaVistaar']) {
    const original = initialPortfolioContent.projects.find(item => item.id === repo.toLowerCase());
    assert.ok(original, repo);
    const project = resolveWorkProject({ ...original, githubUrl: undefined }, {});
    const html = renderToStaticMarkup(createElement(MemoryRouter, null,
      createElement(ProjectShowcase, { project, projectNumber: '01' })
    ));
    assert.ok(html.includes(`href="/work/${repo.toLowerCase()}"`), repo);
    assert.ok(html.includes(`href="https://github.com/sainithinreddy06/${repo}"`), repo);
    assert.ok(html.includes('GITHUB REPO'), repo);
  }
});

test('Spiral gallery renders each curated poster and the active project repository link', () => {
  const html = renderToStaticMarkup(createElement(MemoryRouter, null,
    createElement(PortfolioProvider, { children: createElement(SelectedWork) })
  ));
  for (const id of ['pravaah', 'tapas', 'surestep', 'traffiq', 'vidyavistaar']) {
    assert.ok(html.includes(`data-project-id="${id}"`), id);
  }
  assert.ok(html.includes('href="https://github.com/sainithinreddy06/PRAVAAH"'));
});

test('Repository resolution does not infer links for unlisted projects', () => {
  const project = { ...initialPortfolioContent.projects[0], id: 'unlisted', caseStudySlug: 'unlisted', githubUrl: undefined };
  assert.equal(resolveWorkProject(project, {}).githubUrl, undefined);
});
