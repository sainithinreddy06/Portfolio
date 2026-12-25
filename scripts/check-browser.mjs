// Run against the compiled app with disposable state and offline service fixtures.
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const resolveTool = createRequire(path.resolve(process.env.BROWSER_TOOLS || '.', 'package.json')).resolve;
const { default: puppeteer } = await import(pathToFileURL(resolveTool('puppeteer-core')));
const { default: lighthouse } = await import(pathToFileURL(resolveTool('lighthouse')));
const axe = await readFile(resolveTool('axe-core/axe.min.js'), 'utf8');
async function checkAccessibility(page, description) {
  await page.evaluate(axe);
  const issues = await page.evaluate(async () => {
    const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
    return result.violations.map(v => ({ id: v.id, count: v.nodes.length, examples: v.nodes.slice(0, 3).map(n => n.html) }));
  });
  assert.deepEqual(issues, [], description);
}

const contrastFailures = [];
async function inspectTheme(page, name) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  if (process.env.PORTFOLIO_SCREENSHOTS) {
    await page.screenshot({ path: path.join(process.env.PORTFOLIO_SCREENSHOTS, name.replaceAll('/', '-') + '.png') });
  }
  if (!await page.evaluate(() => Boolean(window.axe))) await page.evaluate(axe);
  const result = await page.evaluate(async () => {
    const { violations, incomplete } = await window.axe.run(document, { runOnly: ['color-contrast'] });
    return { review: incomplete.flatMap(v => v.nodes).length, failures: violations.flatMap(v => v.nodes.map(n =>
      [n.target.join(' '), n.any[0]?.data?.contrastRatio, n.any[0]?.data?.fgColor, n.any[0]?.data?.bgColor])) };
  });
  console.log('Contrast', name, result.review, JSON.stringify(result.failures.slice(0, 8)));
  if (result.failures.length) contrastFailures.push(name);
}

const dir = await mkdtemp(path.join(tmpdir(), 'portfolio-browser-'));
let app, browser;
try {
  await mkdir(path.join(dir, 'data'));
  await cp('data/syncedPortfolio.json', path.join(dir, 'data/syncedPortfolio.json'));
  await cp('public', path.join(dir, 'public'), { recursive: true });
  await writeFile(path.join(dir, 'github.json'), '{"list":[],"details":{}}');
  app = fork(new URL('../tests/fixtures/publication-server.mjs', import.meta.url), ['--production', '--built', '--port', '0'], {
    cwd: dir, env: { NODE_ENV: 'production', PATH: process.env.PATH, GITHUB_USERNAME: 'owner', ADMIN_EMAIL: 'editor@example.invalid', ADMIN_PASSWORD: 'fixture-password' }, execArgv: [], silent: true,
  });
  app.stdout.resume();
  app.stderr.pipe(process.stderr);
  const [{ port }] = await once(app, 'message', { signal: AbortSignal.timeout(15000) });
  const origin = 'http://127.0.0.1:' + port;
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: JSON.parse(process.env.CHROME_FLAGS || '["--no-sandbox"]'),
  });
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', req => req.url().startsWith(origin + '/') || req.url().startsWith('data:') ? req.continue() : req.abort());
  // Observe the blocking theme script before deferred React modules run.
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState === 'interactive') window.initialTheme = document.documentElement.className;
    });
  });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  const checkTheme = async (name, initial = false) => {
    await page.waitForSelector('html.' + name + ' main h1');
    assert.ok(await page.evaluate((name, initial) => {
      const style = getComputedStyle(document.documentElement);
      return (!initial || window.initialTheme.split(' ').includes(name)) &&
        style.colorScheme === name &&
        document.querySelector('meta[name="theme-color"]').content.toLowerCase() === style.getPropertyValue('--bg-primary').trim();
    }, name, initial), name + ' palette, toolbar and native controls');
  };
  await page.goto(origin + '/', { waitUntil: 'networkidle2' });
  const portraitPreload = await page.$eval('link[rel="preload"][as="image"]', link => ({
    srcset: link.getAttribute('imagesrcset'),
    sizes: link.getAttribute('imagesizes'),
    priority: link.getAttribute('fetchpriority'),
  }));
  assert.deepEqual(portraitPreload, {
    srcset: '/images/portrait-340.webp 340w, /images/portrait-680.webp 680w',
    sizes: '(min-width: 640px) 340px, 280px',
    priority: 'high',
  }, 'The responsive hero portrait must be discoverable from the initial HTML');
  const heroPortrait = await page.$eval('#hero picture img', image => {
    const rect = image.getBoundingClientRect();
    return { ratio: rect.width / rect.height, source: image.currentSrc };
  });
  if (/portrait-\d+\.webp$/.test(heroPortrait.source)) {
    assert.ok(Math.abs(heroPortrait.ratio - 1136 / 1385) < 0.01, 'The default hero portrait must reserve its final aspect ratio');
  }
  await checkTheme('light', true);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const layout = () => page.$$eval('header button, main section[id]', nodes => nodes.map(node => {
    const { x, width, height } = node.getBoundingClientRect();
    return [x, width, height];
  }));
  const before = await layout();
  await page.click('[aria-label="Switch to Night theme"]');
  await checkTheme('dark');
  assert.deepEqual(await layout(), before, 'Theme switch moved header controls or resized a section');
  await page.reload({ waitUntil: 'networkidle2' });
  await checkTheme('dark', true);
  await page.click('[aria-label="Switch to Day theme"]');
  await checkTheme('light');
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await page.reload({ waitUntil: 'networkidle2' });
  await checkTheme('light', true);
  // A blocked preference must not prevent startup or in-session switching.
  const blocked = await page.evaluateOnNewDocument(() => {
    for (const method of ['getItem', 'setItem']) {
      const original = Storage.prototype[method];
      Storage.prototype[method] = function (...args) {
        if (args[0] === 'sai_nithin_theme_pref') throw new DOMException('Blocked', 'SecurityError');
        return original.apply(this, args);
      };
    }
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await checkTheme('dark', true);
  await page.click('[aria-label="Switch to Day theme"]');
  await checkTheme('light');
  await page.removeScriptToEvaluateOnNewDocument(blocked.identifier);
  await page.reload({ waitUntil: 'networkidle2' });
  // CDP measurements are observational. Shared runners have variable frame times.
  await page.setViewport({ width: 1365, height: 820 });
  await page.evaluate(() => {
    const rect = Element.prototype.getBoundingClientRect;
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    Element.prototype.getBoundingClientRect = function () {
      if (this.matches('.work-spiral-stage,.work-spiral-scroll-track')) window.motionProbe.reads++;
      return rect.call(this);
    };
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      const key = this.canvas.className;
      if (key) window.motionProbe[key] = (window.motionProbe[key] || 0) + 1;
      return clear.apply(this, args);
    };
    window.motionProbe = { reads: 0 };
  });
  for (const target of ['header', '#about', '.work-spiral-stage', 'paused']) {
    if (target === 'paused') await page.$eval('.work-spiral-motion-control button', el => el.click());
    else await page.$eval(target, el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await new Promise(resolve => setTimeout(resolve, 500));
    const start = await page.metrics();
    const sample = await page.evaluate(async scroll => {
      window.motionProbe = { reads: 0 };
      let frames = 0;
      const begin = performance.now();
      while (performance.now() - begin < 1200) {
        await new Promise(requestAnimationFrame);
        frames++;
        if (scroll) window.scrollBy({ top: 2, behavior: 'instant' });
      }
      return { ...window.motionProbe, frames, ms: Math.round(performance.now() - begin),
        animations: [...new Set(document.getAnimations().filter(a => a.playState === 'running').map(a => a.animationName))] };
    }, target === 'header');
    const end = await page.metrics();
    if (target === 'header') assert.equal(sample.reads, 0, 'Offscreen spiral measured while scrolling');
    if (target === '.work-spiral-stage') assert.ok(sample['work-spiral-sculpture'] > 0, 'Visible smoke should paint');
    if (target === 'paused') assert.equal(sample['work-spiral-sculpture'] || 0, 0, 'Paused smoke repainted');
    console.log('Motion', target, JSON.stringify(sample), 'taskMs', Math.round((end.TaskDuration-start.TaskDuration)*1000), 'layouts', end.LayoutCount-start.LayoutCount);
  }
  const track = '.work-spiral-scroll-track';
  const rollTo = fraction => page.$eval(track, (el, fraction) => {
    const sticky = el.querySelector('.work-spiral-sticky');
    window.scrollBy({ top: el.getBoundingClientRect().top - (parseFloat(getComputedStyle(sticky).top) || 76)
      + (el.clientHeight - sticky.offsetHeight) * fraction, behavior: 'instant' });
  }, fraction);
  await rollTo(0);
  await page.waitForFunction(() => document.querySelector('.work-spiral-project').dataset.active === 'true');
  await page.waitForFunction(() => {
    const poster = document.querySelector('.work-spiral-project[data-active="true"]');
    const matrix = new DOMMatrixReadOnly(getComputedStyle(poster).transform);
    return Math.abs(matrix.m11 - 1.45) < .01 && poster.offsetWidth === poster.parentElement.offsetWidth;
  });
  await rollTo(.94);
  await page.waitForFunction(() => document.querySelector('.work-spiral-project').dataset.active === 'false');
  for (let i = 0; i < 2; i++) {
    await page.$eval('.work-feature-actions button', button => { button.click(); button.click(); });
    await page.waitForSelector('dialog[open]');
    assert.equal(await page.$$eval('dialog[open]', dialogs => dialogs.length), 1);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.work-spiral-dialog', { hidden: true });
  }
  await page.evaluate(() => {
    const buttons = [...document.querySelectorAll('header nav button')];
    for (const label of ['WORK', 'RESUME', 'ABOUT']) buttons.find(b => b.textContent.trim() === label).click();
  });
  await page.waitForFunction(() => location.hash === '#about' && document.activeElement.id === 'about');
  await page.goto(origin + '/', { waitUntil: 'networkidle2' });
  const legalPaths = await page.$$eval('footer nav a', links => links.map(link => link.pathname));
  assert.ok(legalPaths.length);
  for (const theme of ['light', 'dark']) {
    await page.evaluate(theme => localStorage.setItem('sai_nithin_theme_pref', theme === 'light' ? 'day' : 'night'), theme);
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
    const layouts = [390, 820, 1280, 1365].map(width => ['/', width]);
    for (const path of ['/work/pravaah', '/admin', '/missing', ...legalPaths]) {
      for (const width of [390, 820, 1280]) layouts.push([path, width]);
    }
    for (const [route, width] of layouts) {
      await page.setViewport({ width, height: width === 1280 ? 720 : width === 820 ? 1024 : 820 });
      const capture = async label => {
        const folder = process.env.PORTFOLIO_SCREENSHOTS;
        if (!folder) return;
        await mkdir(folder, { recursive: true });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        if (width === 1365 && ['empty-search','index','palette','resume','project'].includes(label))
          return inspectTheme(page, theme + '-' + width + '-' + label);
        await page.screenshot({ path: path.join(folder, theme + '-' + width + '-' + label + '.png') });
      };
      const navigation = await page.goto(origin + route, { waitUntil: route === '/' ? 'networkidle2' : 'load' });
      assert.equal(navigation.status(), route === '/missing' ? 404 : 200);
      await page.waitForSelector('main h1');
      assert.ok(await page.$eval('html', (el, theme) => el.classList.contains(theme), theme), 'Requested theme must be active');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Horizontal overflow at ' + route);
      if (route === '/admin') {
        assert.equal(navigation.headers()['x-robots-tag'], 'noindex, nofollow');
        assert.match(await page.title(), /Portfolio Admin/);
      }
      if (route === '/missing') assert.match(await page.title(), /Page Not Found/);
      if (route === '/') {
        await page.waitForSelector('.work-feature-actions a');
        if (process.env.PORTFOLIO_SCREENSHOTS) {
          await capture('home');
          for (const [label, selector] of [['about', '#about'], ['work', '.work-spiral-stage'], ['contact', '#contact'], ['footer', 'footer']]) {
            await page.$eval(selector, el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
            if (width === 1365 && (label === 'about' || label === 'work')) {
              const canvas = label === 'about' ? '.about-particle-background' : '.work-spiral-sculpture';
              await page.waitForFunction(selector => {
                const el = document.querySelector(selector);
                if (!el?.width || !el.height) return false;
                const sample = document.createElement('canvas');
                sample.width = 160;
                sample.height = 90;
                const ctx = sample.getContext('2d');
                ctx.drawImage(el, 0, 0, 160, 90);
                const pixels = ctx.getImageData(0, 0, 160, 90).data;
                return pixels.some((v, i) => i % 4 === 3 && v > 0);
              }, { timeout: 5000 }, canvas);
            }
            await capture(label);
          }
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        }
        const fits = await page.$eval('.work-feature-actions', actions => {
          const stage = actions.closest('.work-spiral-stage').getBoundingClientRect();
          return [...actions.children].every(link => {
            const rect = link.getBoundingClientRect();
            return rect.top >= stage.top && rect.bottom <= stage.bottom &&
              rect.left >= stage.left && rect.right <= stage.right;
          });
        });
        assert.ok(fits, 'Work actions clipped at ' + width);
        const bounds = await page.evaluate(() => {
          const rect = selector => document.querySelector(selector).getBoundingClientRect();
          return {
            portrait: rect('#hero picture img').right <= document.documentElement.clientWidth,
            separated: innerWidth >= 1024
              ? rect('.work-spiral-viewport').left >= rect('.work-feature-details').right + 15
              : rect('.work-spiral-viewport').bottom <= rect('.work-feature-details').top + 0.5,
            footer: [...document.querySelectorAll('footer a, footer button')].every(el =>
              !el.getClientRects().length || el.getBoundingClientRect().height >= 44),
          };
        });
        assert.deepEqual(bounds, { portrait: true, separated: true, footer: true }, theme + ' ' + width);
      }
      if (route === '/' || width === 390) await checkAccessibility(page, [theme, width, route].join(' '));
      if (route === '/') {
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#main-content');
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
        assert.ok(await page.$eval('picture img', img => img.naturalWidth && img.currentSrc.endsWith('.webp')));
        await page.keyboard.down('Control');
        await page.keyboard.press('k');
        await page.keyboard.up('Control');
        await page.waitForSelector('[aria-label="Command Palette"]');
        await capture('palette');
        const search = '[aria-label="Search commands"]';
        await page.type(search, 'no-match-xyz');
        await page.waitForSelector('[role="listbox"] :not([role="option"])');
        await capture('empty-search');
        await page.click('[aria-label="Command Palette"] button:not([aria-label])');
        assert.ok(await page.$eval(search, el => el === document.activeElement && !el.value));
        await page.focus('[aria-label="Close command palette"]');
        await page.keyboard.press('Enter');
        await page.waitForSelector('[aria-label="Command Palette"]', { hidden: true });
        const index = '[aria-label="Open index menu"]';
        await page.click(index);
        await page.waitForSelector('[aria-label="Site Index Navigation"]');
        await page.keyboard.down('Control');
        await page.keyboard.press('k');
        await page.keyboard.up('Control');
        await capture('index');
        assert.equal(await page.$$eval('[aria-modal="true"]', nodes => nodes.length), 1);
        await page.keyboard.press('Escape');
        await page.waitForFunction(selector => document.activeElement.matches(selector), {}, index);
        await page.keyboard.down('Control');
        await page.keyboard.press('k');
        await page.keyboard.up('Control');
        await page.waitForSelector(search);
        await page.type(search, 'curriculum');
        await page.keyboard.press('Enter');
        await page.waitForSelector('[aria-label="Close resume viewer"]');
        assert.ok(await page.$eval('[role="dialog"]', el => el.scrollWidth <= el.clientWidth));
        await capture('resume');
        await page.keyboard.press('Escape');
        await page.waitForSelector('[aria-label="Close resume viewer"]', { hidden: true });
        const email = await page.$eval('#contact a[href^="mailto:"]', link => link.getAttribute('href'));
        assert.match(email, /^mailto:[^@\s]+@[^@\s]+$/);
      }
      if (route === '/' && process.env.PORTFOLIO_SCREENSHOTS) {
        await page.click('.work-feature-actions button');
        await page.waitForSelector('.work-spiral-dialog[open]');
        await capture('project');
        await page.keyboard.press('Escape');
      }
      if (route !== '/') await capture(route.split('/').pop());
      console.log(theme, width, route, 'passed');
    }
  }
  await page.goto(origin + '/#work', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.activeElement?.id === 'work', { timeout: 5000 });
  assert.ok(await page.$eval('#work', el => Math.abs(el.getBoundingClientRect().top - 76) < 8));
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(origin + '/privacy-policy', { waitUntil: 'networkidle2' });
  await page.click('[aria-label="Open index menu"]');
  await page.click('[aria-label="Site Index Navigation"] nav button:last-child');
  await page.waitForFunction(() => location.hash === '#contact' && document.activeElement?.id === 'contact', { timeout: 5000 });
  await page.evaluate(() => history.back());
  await page.waitForSelector('#legal-heading');
  // Exercise the production cursor CSS across actual overlays and native controls.
  await page.setViewport({ width: 1365, height: 820 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto(origin + '/', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main h1');
  const cursorAt = selector => page.$eval(selector, element => getComputedStyle(element).cursor);
  const finePointer = await page.evaluate(() => matchMedia('(any-pointer: fine) and (any-hover: hover)').matches);
  if (finePointer) {
    assert.match(await cursorAt('body'), /url\(/);
    assert.equal(await page.$eval('html', el => el.classList.contains('has-custom-cursor')), false);
    const index = '[aria-label="Open index menu"]';
    await page.click(index);
    const closeIndex = '[aria-label="Close index dialog"]';
    await page.waitForSelector(closeIndex);
    assert.match(await cursorAt(closeIndex), /url\(/);
    await page.click(closeIndex);
    await page.waitForSelector(closeIndex, { hidden: true });
    await page.keyboard.down('Control');
    await page.keyboard.press('k');
    await page.keyboard.up('Control');
    const closePalette = '[aria-label="Close command palette"]';
    await page.waitForSelector(closePalette);
    assert.match(await cursorAt(closePalette), /url\(/);
    await page.click(closePalette);
    await page.waitForSelector(closePalette, { hidden: true });

    await page.evaluate(() => {
      const fixture = document.createElement('div');
      fixture.id = 'cursor-fixture';
      fixture.innerHTML = '<button type="button"><span>Pointer</span></button><video controls></video><audio controls></audio><iframe title="Cursor fixture"></iframe><input type="range" class="cursor-pointer"><input type="text"><p>Selectable text</p><button disabled><span>Disabled</span></button>';
      document.body.append(fixture);
    });
    for (const tag of ['video', 'audio', 'iframe', 'input[type=range]', 'input[type=text]', 'p']) {
      assert.equal(await cursorAt('#cursor-fixture ' + tag), 'auto', tag + ' should keep a native cursor');
    }
    assert.match(await cursorAt('#cursor-fixture button:not(:disabled) span'), /url\(/);
    assert.equal(await cursorAt('#cursor-fixture button:disabled span'), 'not-allowed');
    if (await page.evaluate(() => document.fullscreenEnabled)) {
      await page.click('#cursor-fixture button:not(:disabled)');
      await page.evaluate(() => document.querySelector('#cursor-fixture').requestFullscreen());
      await page.waitForFunction(() => document.fullscreenElement !== null);
      assert.doesNotMatch(await cursorAt('#cursor-fixture button:not(:disabled)'), /url\(/);
      await page.evaluate(() => document.exitFullscreen());
      await page.waitForFunction(() => document.fullscreenElement === null);
      assert.match(await cursorAt('#cursor-fixture button:not(:disabled)'), /url\(/);
    }
    await page.evaluate(() => document.querySelector('#cursor-fixture').remove());
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    assert.doesNotMatch(await cursorAt('body'), /url\(/);
    assert.doesNotMatch(await cursorAt(index), /url\(/);
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    assert.match(await cursorAt('body'), /url\(/);
    console.log('Global cursor, overlays, media fallback and reduced motion passed');
  } else {
    assert.doesNotMatch(await cursorAt('body'), /url\(/);
    console.log('Native cursor fallback passed; fine-pointer checks unavailable');
  }

  // Exercise the real dialog using only an isolated public snapshot and a blocked media URL.
  const mediaPage = await browser.newPage();
  const snapshot = await (await fetch(origin + '/api/portfolio')).json();
  const demo = snapshot.content.projects.find(p => p.id.toLowerCase() === 'pravaah');
  Object.assign(demo, { videoUrl: 'https://media.example.invalid/demo.webm', videoMimeType: 'video/webm' });
  await mediaPage.setRequestInterception(true);
  mediaPage.on('request', request => {
    if (request.url() === origin + '/api/portfolio') return request.respond({
      contentType: 'application/json', body: JSON.stringify(snapshot),
    });
    return request.url().startsWith(origin + '/') ? request.continue() : request.abort();
  });
  await mediaPage.setViewport({ width: 1365, height: 820 });
  await mediaPage.goto(origin, { waitUntil: 'networkidle2' });
  await mediaPage.$eval('[data-project-id="pravaah"]', button => button.click());
  await mediaPage.waitForSelector('dialog[open] video');
  await mediaPage.click('dialog[open] button[aria-label^="Play demonstration"]');
  await mediaPage.waitForSelector('.project-video-controls');
  assert.equal(await mediaPage.$eval('dialog[open] video', el => getComputedStyle(el).cursor), 'auto');
  const controls = await mediaPage.$eval('.project-video-controls', bar => {
    const player = bar.parentElement;
    player.style.width = '576px';
    const rect = player.getBoundingClientRect();
    const buttons = [...bar.querySelectorAll('button')].filter(b => b.offsetWidth);
    return { width: rect.width, height: rect.height, rows: new Set(buttons.map(b => b.offsetTop)).size,
      contained: buttons.every(b => b.getBoundingClientRect().right <= rect.right + 1) };
  });
  assert.deepEqual(controls, { width: 576, height: 324, rows: 1, contained: true });
  const sizes = [
    [320,568],[360,800],[375,667],[390,844],[414,896],[480,854],[600,960],[768,1024],
    [820,1180],[1024,1366],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2560,1080],
    [568,320],[667,375],[844,390],[1024,768],[1180,820],[390,640],[390,360],
  ];
  const issues = new Map();
  async function sweep(tab, label, selector = 'header,main,footer', viewports = sizes) {
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const [width,height] of viewports) {
      await tab.setViewport({ width, height });
      const problems = await tab.evaluate(selector => {
        const found = new Set();
        const stage = document.querySelector('.work-spiral-stage');
        if (stage && selector === 'header,main,footer') {
          const frame = stage.getBoundingClientRect();
          const gallery = stage.querySelector('.work-spiral-viewport').getBoundingClientRect();
          const info = stage.querySelector('.work-feature-details').getBoundingClientRect();
          if (info.bottom > frame.bottom + 1 || info.top < frame.top ||
              (gallery.bottom > info.top + 1 && gallery.left < info.right - 1)) found.add('gallery');
        }
        if (document.documentElement.scrollWidth > innerWidth) found.add('page');
        for (const root of document.querySelectorAll(selector)) {
          if (root.scrollWidth > root.clientWidth + 2) found.add(root.tagName);
          for (const el of root.querySelectorAll('h1,h2,h3,p,a,button,input,textarea,select,video')) {
            if (!el.offsetWidth || el.closest('[aria-hidden="true"],.work-spiral-tile,.sr-only')) continue;
            const rect = el.getBoundingClientRect();
            if (rect.right > innerWidth + 2 || rect.left < -2)
              found.add(el.tagName + '.' + String(el.className).slice(0,22));
          }
        }
        return [...found];
      }, selector);
      for (const problem of problems) {
        const key = label + ' ' + problem;
        if (!issues.has(key)) issues.set(key, new Set());
        issues.get(key).add(width);
      }
      if (process.env.PORTFOLIO_SCREENSHOTS && label.endsWith('-editor') && width === 320)
        await tab.screenshot({ path: path.join(process.env.PORTFOLIO_SCREENSHOTS, label + '-320.png') });
      if (process.env.PORTFOLIO_SCREENSHOTS && ['day/','night/'].includes(label) && [320,844,2560].includes(width))
        await tab.screenshot({ path: path.join(process.env.PORTFOLIO_SCREENSHOTS, label.slice(0,-1) + '-' + width + '-intro.png') });
    }
    console.log('Responsive', label, viewports.length);
  }
  await mediaPage.$eval('.project-video-controls', bar => bar.parentElement.style.removeProperty('width'));
  assert.ok(await mediaPage.$eval('video', video => video.playsInline));
  for (const mode of ['day', 'night']) {
    await mediaPage.evaluate(mode => {
      const root = document.documentElement;
      if (root.classList.contains('light') !== (mode === 'day'))
        document.querySelector('header button[aria-label^="Switch to"]').click();
    }, mode);
    await mediaPage.waitForSelector(mode === 'day' ? 'html.light' : 'html.dark');
    assert.ok(await mediaPage.$eval('dialog[open] article', article =>
      getComputedStyle(article).backgroundColor === getComputedStyle(article.closest('dialog')).backgroundColor
    ), 'Project article and dialog should switch backgrounds together');
    await mediaPage.evaluate(() => Promise.allSettled(document.querySelector('dialog[open]').getAnimations({ subtree: true })
      .filter(animation => animation instanceof CSSTransition).map(animation => animation.finished)).then(() => undefined));
    await inspectTheme(mediaPage, mode + '-video');
  }
  await sweep(mediaPage, 'video', 'dialog[open]');
  await mediaPage.close();

  const sitemap = await (await fetch(origin + '/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
  const home = urls.find(url => url.pathname === '/');
  assert.ok(home);
  const studies = urls.filter(url => url.pathname.startsWith('/work/'));
  assert.ok(studies.length);
  for (const url of studies) {
    const response = await page.goto(origin + url.pathname, { waitUntil: 'networkidle2' });
    assert.equal(response.status(), 200);
    await page.waitForFunction(() => document.title.endsWith('| Sai Nithin Reddy'));
    assert.equal(await page.$eval('link[rel="canonical"]', el => el.href), url.href);
    assert.equal(await page.$eval('meta[property="og:url"]', el => el.content), url.href);
    assert.equal(await page.$$eval('main [aria-modal="true"]', nodes => nodes.length), 0);
    await page.click('main a[href="/"]');
    await page.waitForSelector('picture img');
    assert.equal(await page.$eval('link[rel="canonical"]', el => el.href), home.href);
    assert.equal(await page.$eval('meta[property="og:url"]', el => el.content), home.href);
  }
  assert.equal(await page.$$eval('meta[property="og:image:width"]', nodes => nodes.length), 1);
  const preview = new URL(await page.$eval('meta[property="og:image"]', el => el.content));
  const previewResponse = await fetch(origin + preview.pathname);
  assert.equal(previewResponse.status, 200);
  const png = Buffer.from(await previewResponse.arrayBuffer());
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  await page.goto(origin + '/work/constructor', { waitUntil: 'networkidle2' });
  await page.waitForSelector('main h1');
  await page.waitForFunction(() => document.querySelector('meta[name="robots"]')?.content === 'noindex');
  assert.equal(await page.$eval('main h1', el => el.textContent), 'Case Study Not Found');
  assert.equal(await page.$eval('meta[name="robots"]', el => el.content), 'noindex');
  console.log(studies.length, 'sitemap case studies, return navigation and social preview passed');
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  for (const mode of ['day','night']) {
    await page.evaluate(value => localStorage.setItem('sai_nithin_theme_pref', value), mode);
    for (const route of ['/', ...legalPaths, ...studies.map(url => url.pathname), '/admin', '/missing']) {
      await page.goto(origin + route, { waitUntil: 'load' });
      await page.waitForSelector('main h1');
      if (route === '/') await page.waitForSelector('.work-feature-actions a');
      assert.ok(await page.$eval('html', (el, mode) => el.classList.contains(mode === 'day' ? 'light' : 'dark'), mode));
      await page.setViewport({ width: 1365, height: 820 });
      await inspectTheme(page, mode + '-route' + route);
      await sweep(page, mode + route);
      await page.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
      await sweep(page, mode + '-scaled' + route, 'header,main,footer', [[320,568],[768,1024],[1280,720]]);
      await page.evaluate(() => { document.documentElement.style.removeProperty('font-size'); });
      if (route === '/') {
        await page.click('[aria-label="Open index menu"]');
        await page.waitForSelector('[aria-label="Site Index Navigation"] nav');
        await sweep(page, mode + '-index', '[aria-label="Site Index Navigation"]');
        await page.keyboard.press('Escape');
        await page.waitForSelector('#site-index-dialog', { hidden: true });
        await page.keyboard.down('Control');
        await page.keyboard.press('k');
        await page.keyboard.up('Control');
        await page.waitForSelector('[aria-label="Search commands"]');
        await sweep(page, mode + '-search', '[aria-label="Command Palette"]');
        await page.type('[aria-label="Search commands"]', 'curriculum');
        await page.keyboard.press('Enter');
        await page.waitForSelector('[aria-label="Close resume viewer"]');
        await sweep(page, mode + '-resume', '[role="dialog"]');
      }
    }
  }
  await page.setViewport({ width: 1365, height: 820 });
  await page.goto(origin + '/admin', { waitUntil: 'networkidle2' });
  await page.type('#admin-email', 'editor@example.invalid');
  await page.type('#admin-password', 'fixture-password');
  const editor = page.waitForResponse(r => r.url() === origin + '/api/admin/portfolio' && r.status() === 200);
  await page.click('button[type=submit]');
  await editor;
  await page.waitForSelector('a[href="/resume.pdf"]');
  const stored = await page.evaluate(() => [localStorage, sessionStorage].some(storage => storage.getItem('sai_nithin_admin_token') !== null));
  assert.equal(stored, false);
  const cookies = await browser.defaultBrowserContext().cookies();
  const session = cookies.find(cookie => cookie.name === 'portfolio_admin');
  assert.ok(session?.httpOnly && session.secure && session.sameSite === 'Strict');
  await page.reload({ waitUntil: 'networkidle2' });
  await page.waitForSelector('a[href="/resume.pdf"]');
  await checkAccessibility(page, 'Authenticated resume editor');
  for (const mode of ['day', 'night']) {
    await page.evaluate(value => localStorage.setItem('sai_nithin_theme_pref', value), mode);
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('a[href="/resume.pdf"]');
    await inspectTheme(page, mode + '-fixture-editor');
    await sweep(page, mode + '-editor');
    for (const name of ['Profile Photo', 'Projects Archive', 'GitHub Sync', 'Profile Data', 'Backup & Export']) {
      await page.evaluate(name => {
        const tab = [...document.querySelectorAll('main button')].find(el => el.textContent.trim() === name);
        tab.click();
      }, name);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
      await page.setViewport({ width: 1365, height: 820 });
      await inspectTheme(page, mode + '-' + name);
      await sweep(page, mode + '-' + name);
    }
    await page.setViewport({ width: 1365, height: 820 });
  }
  for (const [key,widths] of issues) console.log('Bounds', key, [...widths].join(','));
  assert.deepEqual(contrastFailures, [], 'Contrast failures are listed above');
  assert.equal(issues.size, 0, 'Responsive bounds failures are listed above');
  console.log('Authenticated resume editor passed');
  await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
  await page.goto(origin + '/', { waitUntil: 'load' });
  await page.waitForSelector('.work-feature-actions button');
  assert.doesNotMatch(await cursorAt('body'), /url\(/);
  await page.tap('[aria-label="Open index menu"]');
  await page.waitForSelector('#site-index-dialog nav');
  await page.tap('#site-index-dialog button[aria-label="Close index dialog"]');
  await page.waitForSelector('#site-index-dialog', { hidden: true });
  await page.tap('.work-feature-actions button');
  await page.waitForSelector('dialog[open]');
  await page.setViewport({ width: 844, height: 390, hasTouch: true, isMobile: true });
  await page.waitForFunction(() => {
    const rect = document.querySelector('dialog[open]').getBoundingClientRect();
    return rect.width > 0 && rect.top >= 0 && rect.bottom <= innerHeight + 1;
  });
  await page.keyboard.press('Escape');
  await page.browserContext().deleteCookie(session);
  await page.goto(origin + '/admin', { waitUntil: 'load' });
  await page.waitForSelector('#admin-email');
  await page.tap('#admin-email');
  await page.setViewport({ width: 390, height: 360, hasTouch: true, isMobile: true });
  await page.$eval('#admin-email', el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  assert.ok(await page.$eval('#admin-email', el => el === document.activeElement &&
    el.getBoundingClientRect().bottom <= innerHeight && parseFloat(getComputedStyle(el).fontSize) >= 16));
  const zoomSession = await page.createCDPSession();
  await zoomSession.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
  await page.waitForFunction(() => visualViewport.scale >= 1.9);
  await zoomSession.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
  console.log('Touch, rotation, reduced keyboard space and pinch zoom passed');
  assert.deepEqual(errors, []);
  const { lhr } = await lighthouse(origin, {
    port: Number(new URL(browser.wsEndpoint()).port), onlyCategories: ['performance', 'seo'],
    logLevel: 'error',
  });
  assert.equal(lhr.runtimeError, undefined, lhr.runtimeError?.message);
  const audits = lhr.audits;
  const externalTypography = audits['network-requests'].details.items.filter(item =>
    ['Font', 'Stylesheet'].includes(item.resourceType) && new URL(item.url).origin !== origin);
  assert.deepEqual(externalTypography.map(item => item.url), [], 'External font or stylesheet on homepage');
  console.log('Mobile Lighthouse', Object.fromEntries(['largest-contentful-paint', 'first-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'total-byte-weight'].map(k => [k, audits[k].numericValue])));
  console.log('Homepage requests', audits['network-requests'].details.items.length);
  assert.ok(audits['total-byte-weight'].numericValue < 450000, 'Homepage transfer exceeded 450 kB');
  assert.equal(audits['document-title'].score, 1);
} finally {
  await browser?.close();
  if (app && app.exitCode === null && app.signalCode === null) {
    const exited = once(app, 'exit');
    app.kill('SIGKILL');
    await exited;
  }
  await rm(dir, { recursive: true, force: true });
}
