import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isLegalRoute, legalRoutes } from '../src/content/legalRoutes';

test('legal routes are unique and match direct requests with or without a trailing slash', () => {
  assert.equal(new Set(legalRoutes.map(route => route.path)).size, 5);
  for (const route of legalRoutes) {
    assert.equal(isLegalRoute(route.path), true);
    assert.equal(isLegalRoute(route.path + '/'), true);
  }
  for (const path of ['/admin', '/work/privacy-policy', '/privacy-policy/extra', '/unknown']) {
    assert.equal(isLegalRoute(path), false);
  }
});
