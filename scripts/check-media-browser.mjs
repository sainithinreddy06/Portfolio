// Browser check of the built site with disposable portfolio data and a local media fixture.
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const measureOnly = process.argv.includes('--measure-only');
const browserTools = process.env.BROWSER_TOOLS || path.join(tmpdir(), 'portfolio-browser-tools');
const resolveTool = createRequire(path.resolve(browserTools, 'package.json')).resolve;
const { default: puppeteer } = await import(pathToFileURL(resolveTool('puppeteer-core')));
const axe = await readFile(resolveTool('axe-core/axe.min.js'), 'utf8');
const fixturePath = path.join(browserTools, 'portfolio-fixture.webm');

async function makeMedia(browser) {
  try { return await readFile(fixturePath); } catch { /* Generate once for comparable runs. */ }
  const page = await browser.newPage();
  const base64 = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const draw = canvas.getContext('2d');
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const destination = audio.createMediaStreamDestination();
    oscillator.frequency.value = 440;
    oscillator.connect(destination);
    oscillator.start();
    await audio.resume();
    const videoTrack = canvas.captureStream(12).getVideoTracks()[0];
    const stream = new MediaStream([videoTrack, ...destination.stream.getAudioTracks()]);
    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8,opus' });
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const finished = new Promise(resolve => { recorder.onstop = resolve; });
    recorder.start();
    let frame = 0;
    const interval = setInterval(() => {
      draw.fillStyle = '#17202b';
      draw.fillRect(0, 0, 640, 360);
      draw.fillStyle = '#f4f7fa';
      draw.font = '28px sans-serif';
      draw.fillText('Portfolio media test ' + frame++, 40, 180);
    }, 80);
    await new Promise(resolve => setTimeout(resolve, 4200));
    clearInterval(interval);
    recorder.stop();
    await finished;
    oscillator.stop();
    await audio.close();
    stream.getTracks().forEach(track => track.stop());
    return await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(new Blob(chunks, { type: 'video/webm' }));
    });
  });
  await page.close();
  const bytes = Buffer.from(base64, 'base64');
  await writeFile(fixturePath, bytes);
  return bytes;
}

async function makeMp4() {
  const target = path.join(browserTools, 'portfolio-fixture.mp4');
  try { return await readFile(target); } catch { /* Fetch the CC0 MDN sample once. */ }
  const response = await fetch('https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4');
  assert.equal(response.status, 200);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(target, bytes);
  return bytes;
}

const dir = await mkdtemp(path.join(tmpdir(), 'portfolio-media-browser-'));
let app, browser;
try {
  browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
  const media = await makeMedia(browser);
  const mp4 = await makeMp4();
  assert.ok(media.length > 10000);
  assert.ok(mp4.length > 10000);
  await mkdir(path.join(dir, 'data'));
  await cp('dist', path.join(dir, 'dist'), { recursive: true });
  await cp('public', path.join(dir, 'public'), { recursive: true });
  const state = JSON.parse(await readFile('data/syncedPortfolio.json', 'utf8'));
  for (const id of ['pravaah', 'tapas', 'surestep', 'traffiq']) {
    const project = state.content.projects.find(item => item.id.toLowerCase() === id);
    assert.ok(project, `Missing browser fixture project ${id}`);
    project.videoUrl = 'https://media.example.invalid/demo.webm';
    delete project.repositoryId;
    delete project.lastSyncedAt;
    delete project.githubRepoName;
    project.source = 'manual';
  }
  state.content.projects.find(item => item.id.toLowerCase() === 'pravaah').videoCaptions = 'https://media.example.invalid/en.vtt';
  state.content.projects.find(item => item.id.toLowerCase() === 'tapas').videoUrl = 'https://media.example.invalid/demo.mp4';
  state.content.projects.find(item => item.id.toLowerCase() === 'surestep').videoUrl = 'https://media.example.invalid/missing.webm';
  state.content.projects.find(item => item.id.toLowerCase() === 'surestep').videoPoster = 'https://media.example.invalid/missing-poster.png';
  state.content.projects.find(item => item.id.toLowerCase() === 'traffiq').videoUrl = 'https://drive.google.com/file/d/abcDEF0123_-example/view';
  await writeFile(path.join(dir, 'data/syncedPortfolio.json'), JSON.stringify(state));
  await writeFile(path.join(dir, 'github.json'), '{"list":[],"details":{}}');
  app = fork(new URL('../tests/fixtures/publication-server.mjs', import.meta.url), ['--production', '--built', '--port', '0'], {
    cwd: dir, env: { NODE_ENV: 'production', PATH: process.env.PATH, GITHUB_USERNAME: 'owner', ADMIN_EMAIL: 'editor@example.invalid', ADMIN_PASSWORD: 'fixture-password' }, execArgv: [], silent: true,
  });
  app.stdout.resume();
  app.stderr.pipe(process.stderr);
  const [{ port }] = await once(app, 'message', { signal: AbortSignal.timeout(15000) });
  const origin = `http://127.0.0.1:${port}`;
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', request => {
    const url = request.url();
    if (url === 'https://media.example.invalid/en.vtt') return void request.respond({ status: 200, contentType: 'text/vtt', headers: { 'access-control-allow-origin': '*' }, body: 'WEBVTT\n\n00:00:00.000 --> 00:00:03.000\nTest caption\n' });
    if (url === 'https://media.example.invalid/missing-poster.png') return void request.respond({ status: 404, contentType: 'text/plain', body: 'Unavailable' });
    if (url === 'https://media.example.invalid/missing.webm') return void request.respond({ status: 404, contentType: 'text/plain', body: 'Unavailable' });
    if (url === 'https://media.example.invalid/demo.webm' || url === 'https://media.example.invalid/demo.mp4') {
      const bytes = url.endsWith('.mp4') ? mp4 : media;
      const match = request.headers().range?.match(/^bytes=(\d+)-(\d*)$/);
      const start = match ? Number(match[1]) : 0;
      const end = match?.[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
      return void request.respond({ status: match ? 206 : 200, contentType: url.endsWith('.mp4') ? 'video/mp4' : 'video/webm', headers: {
        'access-control-allow-origin': '*', 'timing-allow-origin': '*', 'accept-ranges': 'bytes', 'content-length': String(end - start + 1),
        ...(match ? { 'content-range': `bytes ${start}-${end}/${bytes.length}` } : {}),
      }, body: bytes.subarray(start, end + 1) });
    }
    if (url.startsWith(origin + '/') || url.startsWith('data:')) return void request.continue();
    return void request.abort();
  });
  const measurements = [];
  for (const width of [320, 360, 375, 390, 414, 480, 768, 1024, 1440, 1920]) {
    await page.setViewport({ width, height: width === 320 ? 568 : 820, isMobile: width < 768, hasTouch: width < 768 });
    const navigation = await page.goto(origin + '/', { waitUntil: 'networkidle2' });
    try { await page.waitForSelector('button[aria-label^="Play demonstration"]', { timeout: 5000 }); }
    catch (error) {
      console.error('Media fixture diagnostics', navigation.status(), await page.title(), await page.evaluate(async () => {
        const response = await fetch('/api/portfolio');
        const state = await response.json();
        return { work: document.querySelector('#work')?.innerText.slice(0, 700), status: response.status,
          videos: state.content?.projects?.filter(project => project.videoUrl).map(project => [project.id, project.videoUrl]) };
      }));
      throw error;
    }
    const initialRequests = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => entry.name.includes('demo.webm')).length);
    assert.equal(initialRequests, 0, 'Media must not download before poster interaction');
    await page.evaluate(() => {
      const video = document.querySelector('video');
      window.mediaStart = performance.now();
      video.addEventListener('loadedmetadata', () => { window.mediaMetadata = performance.now(); }, { once: true });
      video.addEventListener('loadeddata', () => { window.mediaFirstFrame = performance.now(); }, { once: true });
      video.addEventListener('playing', () => { window.mediaPlaying = performance.now(); }, { once: true });
    });
    await page.click('button[aria-label^="Play demonstration"]');
    await page.waitForFunction(() => window.mediaPlaying && document.querySelector('video').currentTime > 0, { timeout: 10000 });
    const result = await page.evaluate(() => {
      const video = document.querySelector('video');
      const shell = video.getBoundingClientRect();
      const player = video.parentElement.parentElement.getBoundingClientRect();
      const resource = performance.getEntriesByType('resource').find(entry => entry.name.endsWith('/demo.webm'));
      const clipped = [...video.parentElement.parentElement.querySelectorAll('button')].filter(button => button.getClientRects().length > 0)
        .filter(button => { const rect = button.getBoundingClientRect(); return rect.left < player.left - 1 || rect.right > player.right + 1; })
        .map(button => button.getAttribute('aria-label'));
      return { startMs: Math.round(window.mediaPlaying - window.mediaStart), metadataMs: Math.round(window.mediaMetadata - window.mediaStart),
        firstFrameMs: Math.round(window.mediaFirstFrame - window.mediaStart), fixtureTtfbMs: resource?.responseStart ? Math.round(resource.responseStart - resource.requestStart) : null,
        width: Math.round(shell.width), height: Math.round(shell.height),
        videoWidth: video.videoWidth, videoHeight: video.videoHeight, audioTracks: video.captureStream().getAudioTracks().length,
        paused: video.paused, overflow: document.documentElement.scrollWidth > innerWidth, clipped };
    });
    assert.equal(result.paused, false, 'One poster click should begin playback');
    assert.equal(result.audioTracks, 1, 'The fixture has one embedded audio track');
    assert.deepEqual([result.videoWidth, result.videoHeight], [640, 360]);
    assert.equal(result.overflow, false);
    assert.deepEqual(result.clipped, [], `Clipped controls at ${width}px`);
    assert.ok(result.width <= 1024 && Math.abs(result.width / result.height - 16 / 9) < 0.02, JSON.stringify(result));
    measurements.push({ viewport: width, ...result });
    if (!measureOnly) {
      const native = width < 768;
      assert.equal(await page.$eval('video', element => element.controls), native);
      const overlay = await page.$eval('video', video => {
        const rect = video.getBoundingClientRect();
        const player = video.parentElement.parentElement;
        const shell = player.getBoundingClientRect();
        const controls = player.querySelector('.project-video-controls') || player.querySelector('button[aria-label="Close video"]');
        const bounds = controls.getBoundingClientRect();
        return { contained: bounds.top >= rect.top - 1 && bounds.bottom <= rect.bottom + 1 && bounds.left >= rect.left - 1 && bounds.right <= rect.right + 1,
          extraHeight: Math.abs(shell.height - rect.height),
          position: getComputedStyle(controls).position };
      });
      assert.equal(overlay.contained, true, 'Controls must overlay the video, not sit below it');
      assert.ok(overlay.extraHeight <= 1, 'Player must not add a separate control strip');
      assert.equal(overlay.position, 'absolute');
      assert.equal(await page.$eval('video', element => element.playsInline), true);
      if (native) {
        assert.equal(await page.$('button[aria-label="Player settings"]'), null);
        assert.equal(await page.$('input[aria-label="Seek video"]'), null);
        assert.equal(await page.$('iframe[title*="Google Drive"]'), null);
        await page.$eval('video', video => video.pause());
        assert.equal(await page.$eval('video', video => video.paused), true);
        await page.$eval('video', async video => { video.currentTime = 1; await video.play(); });
        assert.equal(await page.$eval('video', video => video.paused), false);
      }
      if (process.argv.includes('--screenshots') && [375, 1440].includes(width)) {
        await page.screenshot({ path: path.join(browserTools, `portfolio-player-${width}.png`) });
      }
      if (width === 768) {
        await page.$eval('video', video => video.parentElement.parentElement.focus());
        await page.keyboard.press('k');
        assert.equal(await page.$eval('video', video => video.paused), true);
        await page.keyboard.press('k');
        await page.waitForFunction(() => !document.querySelector('video').paused);
        await page.keyboard.press('ArrowRight');
        assert.ok(await page.$eval('video', video => video.currentTime >= video.duration - 0.2));
        await page.keyboard.press('ArrowLeft');
        assert.ok(await page.$eval('video', video => video.currentTime < 0.2));
        await page.keyboard.press('m');
        assert.equal(await page.$eval('video', video => video.muted), true);
        await page.keyboard.press('m');
        assert.equal(await page.$eval('video', video => video.muted), false);
        await page.focus('button[aria-label="Turn captions off"]');
        await page.keyboard.press('Enter');
        assert.equal(await page.$eval('video', video => video.textTracks[0].mode), 'disabled');
        await page.focus('button[aria-label="Turn captions on"]');
        await page.keyboard.press('Enter');
        assert.equal(await page.$eval('video', video => video.textTracks[0].mode), 'showing');
        await page.evaluate(axe);
        const openViolations = await page.evaluate(async () => (await window.axe.run(document.querySelector('video').parentElement.parentElement, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.html) })));
        assert.deepEqual(openViolations, []);
        await page.$eval('video', video => { video.currentTime = 0; video.playbackRate = 1; });
        if (await page.$eval('video', video => video.paused)) {
          await page.$eval('video', video => video.parentElement.parentElement.focus());
          await page.keyboard.press('k');
        }
        await page.hover('video');
        await page.$eval('video', video => video.parentElement.parentElement.focus());
        await page.waitForFunction(() => getComputedStyle(document.querySelector('button[aria-label="Player settings"]').parentElement.parentElement.parentElement).opacity === '0', { timeout: 4000 });
        await page.focus('button[aria-label="Enter fullscreen"]');
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => document.fullscreenElement || document.body.innerText.includes('Fullscreen is unavailable'), { timeout: 3000 });
        if (await page.evaluate(() => Boolean(document.fullscreenElement))) {
          assert.equal(await page.$eval('video', video => video.paused), false);
          await page.$eval('video', video => video.parentElement.parentElement.focus());
          await page.keyboard.press('Escape');
          await page.waitForFunction(() => !document.fullscreenElement, { timeout: 3000 });
        }
        if (await page.$('button[aria-label="Picture in picture"]')) {
          await page.focus('button[aria-label="Picture in picture"]');
          await page.keyboard.press('Enter');
          await page.waitForFunction(() => document.pictureInPictureElement || document.body.innerText.includes('Picture in picture is unavailable'), { timeout: 3000 });
          if (await page.evaluate(() => Boolean(document.pictureInPictureElement))) await page.evaluate(() => document.exitPictureInPicture());
        }
      }
      if (!native) {
        await page.focus('button[aria-label="Player settings"]');
        await page.keyboard.press('Enter');
        await page.waitForSelector('select[aria-label="Playback speed"]', { timeout: 2000 });
        assert.equal(await page.$eval('select[aria-label="Playback speed"]', select => {
          const video = document.querySelector('video').getBoundingClientRect();
          const menu = select.closest('div').getBoundingClientRect();
          return menu.top >= video.top - 1 && menu.bottom <= video.bottom + 1 && menu.right <= video.right + 1;
        }), true, 'Settings must stay inside the video');
        await page.select('select[aria-label="Playback speed"]', '1.5');
        assert.equal(await page.$eval('video', element => element.playbackRate), 1.5);
        await page.focus('button[aria-label="Player settings"]');
        await page.keyboard.press('Enter');
      }
      if (width === 375 || width === 768) {
        await page.click('button[aria-label="Play demonstration of TAPAS"]');
        await page.waitForFunction(() => { const videos = [...document.querySelectorAll('video')]; return videos.some(video => video.querySelector('source[src$=".mp4"]') && !video.paused && video.videoWidth > 0); }, { timeout: 10000 });
        assert.equal(await page.$eval('video:has(source[src$=".webm"])', video => video.paused), true, 'Starting MP4 must pause WebM');
        assert.equal(await page.$eval('video:has(source[src$=".mp4"])', video => video.controls), native);
        await page.$eval('video:has(source[src$=".mp4"])', video => video.parentElement.parentElement.querySelector('button[aria-label="Close video"]').focus());
        await page.keyboard.press('Enter');
      }
      await page.focus('button[aria-label="Close video"]');
      await page.keyboard.press('Enter');
      assert.equal(await page.$eval('video', element => element.paused), true);
      assert.ok(await page.$('button[aria-label^="Play demonstration"]'));
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label')?.startsWith('Play demonstration'));
      await page.evaluate(axe);
      const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('video').parentElement.parentElement, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => ({ html: node.html, summary: node.failureSummary })) })));
      assert.deepEqual(violations, []);
    }
  }
  if (!measureOnly) {
    await page.goto(origin + '/', { waitUntil: 'networkidle2' });
    await page.$eval('button[aria-label="Play demonstration of SureStep"]', button => button.scrollIntoView());
    await page.waitForFunction(() => document.querySelector('button[aria-label="Play demonstration of SureStep"]')?.innerText.includes('SureStep'), { timeout: 5000 });
    await page.click('button[aria-label="Play demonstration of SureStep"]');
    await page.waitForSelector('[role="alert"]', { timeout: 10000 });
    assert.match(await page.$eval('[role="alert"]', element => element.textContent), /unavailable|unsupported/i);
    assert.ok(await page.$('[role="alert"] button'));
    await page.goto(origin + '/', { waitUntil: 'networkidle2' });
    await page.click('button[aria-label="Play demonstration of TRAFFIQ"]');
    await page.waitForSelector('iframe[title*="Google Drive"]');
    assert.match(await page.$eval('iframe[title*="Google Drive"]', frame => frame.src), /^https:\/\/drive\.google\.com\/file\/d\//);
    assert.match(await page.$eval('iframe[title*="Google Drive"]', frame => frame.parentElement.innerText), /may need to press play/i);
    await page.$eval('iframe[title*="Google Drive"]', frame => frame.parentElement.querySelector('button').focus());
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Play demonstration of TRAFFIQ');
    await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
    await page.goto(origin + '/', { waitUntil: 'networkidle2' });
    await page.click('button[aria-label="Play demonstration of TRAFFIQ"]');
    await page.waitForFunction(() => document.body.innerText.includes('Try inline preview'));
    assert.equal(await page.$('iframe[title*="Google Drive"]'), null, 'Mobile must not mount Drive before explicit preview');
    const external = await page.$eval('a', links => links.find(link => link.textContent === 'Open in Google Drive')?.href);
    assert.equal(external, 'https://drive.google.com/file/d/abcDEF0123_-example/view');
    await page.evaluate(() => [...document.querySelectorAll('button')].find(button => button.textContent === 'Try inline preview').click());
    await page.waitForSelector('iframe[title*="Google Drive"]');
    await page.$eval('iframe[title*="Google Drive"]', frame => frame.parentElement.querySelector('button').focus());
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Play demonstration of TRAFFIQ');
    assert.equal(await page.$('iframe[title*="Google Drive"]'), null);
  }
  console.log(JSON.stringify({ mode: measureOnly ? 'measure-only' : 'verification', fixtureBytes: media.length, measurements }, null, 2));
  await page.close();
} finally {
  await browser?.close();
  if (app && app.exitCode === null && app.signalCode === null) {
    const exited = once(app, 'exit');
    app.kill('SIGKILL');
    await exited;
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
