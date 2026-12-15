import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProjectVideo } from '../src/components/sections/ProjectShowcase';
import { ProjectCover } from '../src/components/sections/SelectedWork';
import type { ProjectItem } from '../src/content/types';
import { getGalleryPosterImageUrl } from '../src/content/projectVideo';

const project: ProjectItem = {
  id: 'example', name: 'Example project', tagline: 'A real project tagline',
  category: 'Full stack', stack: [], description: 'Example', summary: 'Example',
  status: 'Prototype', features: [], hasArchitecture: false,
};
const drive = 'https://drive.google.com/file/d/abcDEF0123_-example/view';

test('all supported video sources use a project-specific cover or custom image', () => {
  for (const videoUrl of [drive, 'https://example.invalid/demo.mp4', 'https://example.invalid/demo.webm']) {
    const render = (videoPoster?: string) => renderToStaticMarkup(createElement(ProjectVideo, { project: { ...project, videoUrl, videoPoster } }));
    const automatic = render();
    assert.match(automatic, /Example project/);
    assert.match(automatic, /A real project tagline/);
    assert.match(automatic, /Full stack/);
    assert.match(automatic, /Play demo/);
    assert.doesNotMatch(automatic, /<iframe/);
    const custom = render('https://example.invalid/cover.webp');
    assert.match(custom, /<img[^>]*src="https:\/\/example\.invalid\/cover\.webp"/);
    assert.doesNotMatch(custom, /A real project tagline/);
    if (videoUrl === drive) assert.doesNotMatch(custom, /<video/);
    else {
      assert.match(custom, /<video[^>]*preload="none"/);
      assert.doesNotMatch(custom, /<video[^>]*hidden/);
    }
  }
  assert.equal(renderToStaticMarkup(createElement(ProjectVideo, { project })), '');
});

test('admin preview reports custom poster loading without showing diagnostics publicly', () => {
  for (const videoUrl of [drive, 'https://example.invalid/demo.mp4']) {
    const props = { project: { ...project, videoUrl, videoPoster: 'https://example.invalid/cover.webp' } };
    assert.match(renderToStaticMarkup(createElement(ProjectVideo, { ...props, showPosterStatus: true })), /Checking custom poster image/);
    assert.doesNotMatch(renderToStaticMarkup(createElement(ProjectVideo, props)), /Checking custom poster image/);
  }
});

test('public Drive previews defer third-party thumbnails and the editor can check them', () => {
  const videoPoster = 'https://drive.google.com/file/d/abcDEF0123_-example/view?usp=sharing';
  const html = renderToStaticMarkup(createElement(ProjectVideo, { project: { ...project, videoUrl: drive, videoPoster } }));
  assert.doesNotMatch(html, /src="https:\/\/drive\.google\.com\//);
  const preview = renderToStaticMarkup(createElement(ProjectVideo, { project: { ...project, videoUrl: drive, videoPoster }, showPosterStatus: true }));
  assert.match(preview, /src="https:\/\/drive\.google\.com\/thumbnail\?id=abcDEF0123_-example&amp;sz=w1280"/);
  assert.doesNotMatch(html, /src="https:\/\/drive\.google\.com\/file\/d\//);
});


test('gallery preview accepts only validated image URL sources', () => {
  const managed = '/api/portfolio/asset/poster-12345678-1234-4234-8234-123456789abc.webp';
  assert.equal(getGalleryPosterImageUrl(managed), managed);
  assert.equal(getGalleryPosterImageUrl('https://example.invalid/cover.webp'), 'https://example.invalid/cover.webp');
  assert.equal(getGalleryPosterImageUrl('https://example.invalid/cover<test>.webp'), 'https://example.invalid/cover%3Ctest%3E.webp');
  assert.equal(getGalleryPosterImageUrl(drive), 'https://drive.google.com/thumbnail?id=abcDEF0123_-example&sz=w1280');
  assert.equal(getGalleryPosterImageUrl(drive + '?resourcekey=0-test_key'), 'https://drive.google.com/thumbnail?id=abcDEF0123_-example&sz=w1280&resourcekey=0-test_key');
  for (const invalid of [undefined, '', 'javascript:void(0)', 'data:text/html,test', '//example.invalid/cover.png', 'http://example.invalid/cover.png', 'https://user:pass@example.invalid/cover.png', 'https://drive.google.com/drive/folders/abcDEF0123_-example', 'https://drive.google.com:444/file/d/abcDEF0123_-example/view', drive + '?resourcekey=%2Fbad', '/api/portfolio/asset/resume-v-123-abcdef.pdf']) {
    assert.equal(getGalleryPosterImageUrl(invalid), undefined);
  }
});


test('shared Work and Architecture cover renders public Drive gallery posters independently of video', () => {
  const cover = (fields: Partial<ProjectItem>) => renderToStaticMarkup(createElement(ProjectCover, { project: { ...project, ...fields } }));
  assert.match(cover({ galleryPoster: drive }), /src="https:\/\/drive\.google\.com\/thumbnail\?id=abcDEF0123_-example&amp;sz=w1280"/);
  assert.doesNotMatch(cover({ videoPoster: drive }), /src="https:\/\/drive\.google\.com/);
  assert.match(cover({ galleryPoster: '/api/portfolio/asset/poster-12345678-1234-4234-8234-123456789abc.webp' }), /src="\/api\/portfolio\/asset\/poster-/);
});
