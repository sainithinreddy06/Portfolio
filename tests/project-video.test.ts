import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getProjectVideo, projectVideoError } from '../src/content/projectVideo.ts';
import { isPortfolioContent } from '../server/portfolioValidation.ts';

test('missing videos have no player configuration', () => {
  for (const videoUrl of [undefined, null, '', '   ']) {
    assert.equal(getProjectVideo({ videoUrl }), undefined);
    assert.equal(projectVideoError({ videoUrl }), undefined);
  }
});

test('MP4 and WebM use path extensions, including signed URLs', () => {
  for (const [file, mime] of [['demo.MP4', 'video/mp4'], ['demo.webm?version=2', 'video/webm']]) {
    const videoUrl = `https://media.example.invalid/${file}`;
    assert.equal(getProjectVideo({ videoUrl })?.mime, mime);
  }
});

test('explicit format supports direct media URLs without file extensions', () => {
  const videoUrl = 'https://media.example.invalid/download?id=demo';
  assert.equal(getProjectVideo({ videoUrl, videoMimeType: 'video/mp4' })?.mime, 'video/mp4');
  assert.equal(getProjectVideo({ videoUrl, videoMimeType: 'video/webm' })?.mime, 'video/webm');
  assert.match(projectVideoError({ videoUrl }) || '', /Select MP4 or WebM/);
});

test('unsafe, unsupported and mismatched media never produce a player', () => {
  const invalid = [
    { videoUrl: 'javascript:alert(1)' }, { videoUrl: 'http://example.invalid/demo.mp4' },
    { videoUrl: '//example.invalid/demo.mp4' }, { videoUrl: 'data:video/mp4;base64,AAAA' },
    { videoUrl: 'https://user:password@example.invalid/demo.mp4' },
    { videoUrl: 'https://example.invalid/demo.mov' },
    { videoUrl: 'https://example.invalid/demo', videoMimeType: 'video/avi' as never },
    { videoUrl: 'https://example.invalid/demo.mp4', videoMimeType: 'video/webm' as const },
    { videoUrl: 'https://example.invalid/demo.mp4', videoPoster: 'javascript:alert(1)' },
    { videoUrl: 'https://example.invalid/demo.mp4', videoCaptions: 'https://example.invalid/captions.txt' },
    { videoUrl: null, videoPoster: 'https://example.invalid/poster.png' },
  ];
  for (const media of invalid) {
    assert.ok(projectVideoError(media));
    assert.equal(getProjectVideo(media), undefined);
  }
});

test('caption and poster settings survive valid configuration', () => {
  const media = getProjectVideo({ videoUrl: 'https://example.invalid/demo.mp4',
    videoCaptions: 'https://example.invalid/en.vtt', videoPoster: 'https://example.invalid/poster.webp' });
  assert.equal(media?.captions, 'https://example.invalid/en.vtt');
  assert.equal(media?.poster, 'https://example.invalid/poster.webp');
});

test('server validates media without breaking existing persisted projects', () => {
  const { content } = JSON.parse(readFileSync(new URL('../data/syncedPortfolio.json', import.meta.url), 'utf8'));
  assert.equal(isPortfolioContent(content), true);
  const original = structuredClone(content);
  content.projects[0].videoUrl = 'https://example.invalid/demo.webm';
  content.projects[0].videoMimeType = 'video/webm';
  assert.equal(isPortfolioContent(content), true);
  content.projects[0].videoUrl = 'https://example.invalid/watch?id=demo';
  content.projects[0].videoMimeType = 'video/mp4';
  assert.equal(isPortfolioContent(content), true);
  content.projects[0].videoMimeType = undefined;
  for (const bad of [42, false, {}, [], 'javascript:alert(1)', 'https://example.invalid/watch']) {
    content.projects[0].videoUrl = bad;
    assert.equal(isPortfolioContent(content), false);
  }
  assert.deepEqual(original.projects[0].videoUrl, undefined);
});
