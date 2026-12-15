import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getDrivePreviewUrl, getPosterImageUrl, getProjectVideo, projectVideoError } from '../src/content/projectVideo.ts';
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

test('Google Drive sharing URLs are converted to safe inline preview URLs', () => {
  const id = 'abcDEF0123_-example';
  const base = 'https://drive.google.com/file/d/' + id;
  for (const videoUrl of [base + '/view?usp=sharing', base + '/preview', base, 'https://drive.google.com/open?id=' + id, 'https://drive.google.com/uc?id=' + id]) {
    const media = getProjectVideo({ videoUrl });
    assert.equal(media?.drivePreview, base + '/preview');
    assert.equal(media?.mime, undefined);
    assert.equal(projectVideoError({ videoUrl }), undefined);
  }
  assert.equal(getDrivePreviewUrl(base + '/view?resourcekey=0-test_key&usp=sharing'), base + '/preview?resourcekey=0-test_key');
  for (const videoUrl of ['http://drive.google.com/file/d/' + id + '/view', 'https://drive.google.com.evil.invalid/file/d/' + id + '/view', 'https://drive.google.com:444/file/d/' + id + '/view', 'https://drive.google.com/drive/folders/' + id, base + '/edit', base + '/view?resourcekey=%2Fbad', 'https://drive.google.com/file/d/short/view']) {
    assert.equal(getDrivePreviewUrl(videoUrl), undefined);
    assert.ok(projectVideoError({ videoUrl }));
  }
  assert.ok(projectVideoError({ videoUrl: base + '/view', videoMimeType: 'video/mp4' }));
});

test('Drive accepts a custom HTTPS poster but rejects unsafe posters and custom captions', () => {
  const videoUrl = 'https://drive.google.com/file/d/abcDEF0123_-example/view';
  const videoPoster = 'https://example.invalid/poster.webp';
  assert.equal(getProjectVideo({ videoUrl, videoPoster })?.poster, videoPoster);
  assert.equal(projectVideoError({ videoUrl, videoPoster }), undefined);
  assert.equal(getProjectVideo({ videoUrl })?.poster, undefined);
  for (const bad of ['javascript:alert(1)', 'http://example.invalid/poster.jpg', 'https://user:password@example.invalid/poster.jpg']) {
    assert.ok(projectVideoError({ videoUrl, videoPoster: bad }));
  }
  assert.ok(projectVideoError({ videoUrl, videoCaptions: 'https://example.invalid/en.vtt' }));
});

test('public Drive poster sharing links become thumbnail URLs without modifying stored settings', () => {
  const id = 'abcDEF0123_-example';
  const base = 'https://drive.google.com/file/d/' + id;
  const target = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1280';
  for (const value of [base + '/view?usp=sharing', base + '/preview', 'https://drive.google.com/open?id=' + id]) {
    assert.equal(getPosterImageUrl(value), target);
    const project = { videoUrl: 'https://example.invalid/demo.mp4', videoPoster: value };
    assert.equal(getProjectVideo(project)?.poster, target);
    assert.equal(project.videoPoster, value);
  }
  assert.equal(getPosterImageUrl(base + '/view?resourcekey=0-test_key'), target + '&resourcekey=0-test_key');
  assert.equal(getPosterImageUrl(target), target);
  assert.equal(getPosterImageUrl('https://example.invalid/image.png'), 'https://example.invalid/image.png');
  assert.equal(getPosterImageUrl('javascript:alert(1)'), undefined);
  assert.equal(getPosterImageUrl('https://drive.google.com.evil.invalid/file/d/' + id + '/view'), 'https://drive.google.com.evil.invalid/file/d/' + id + '/view');
});


test('server accepts public Drive gallery file links without a demonstration video', () => {
  const { content } = JSON.parse(readFileSync(new URL('../data/syncedPortfolio.json', import.meta.url), 'utf8'));
  const project = content.projects[0];
  project.galleryPoster = 'https://drive.google.com/file/d/abcDEF0123_-example/view?usp=sharing';
  assert.equal(isPortfolioContent(content), true);
  project.galleryPoster = 'https://drive.google.com/drive/folders/abcDEF0123_-example';
  assert.equal(isPortfolioContent(content), false);
});
