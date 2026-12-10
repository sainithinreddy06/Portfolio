import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { PortfolioProvider } from '../src/content/index.tsx';
import { SelectedWork } from '../src/components/sections/SelectedWork.tsx';

test('Work links each curated card to its own repo before the first API response', () => {
  const html = renderToStaticMarkup(createElement(MemoryRouter, null,
    createElement(PortfolioProvider, { children: createElement(SelectedWork) })
  ));
  const cards = html.match(/<article\b[\s\S]*?<\/article>/g) ?? [];
  for (const repo of ['PRAVAAH', 'TAPAS', 'SureStep', 'TRAFFIQ', 'VidyaVistaar']) {
    const card = cards.find(item => item.includes(`href="/work/${repo.toLowerCase()}"`));
    assert.ok(card?.includes(`href="https://github.com/sainithinreddy06/${repo}"`), repo);
  }
});
