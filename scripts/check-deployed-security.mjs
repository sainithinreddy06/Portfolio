import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(path.join(process.env.BROWSER_TOOLS, 'package.json'));
const puppeteer = require('puppeteer-core');
const origin = 'https://sai-nithin-portfolio.onrender.com';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  const pending = [];
  const scripts = new Set();
  const evidence = { pages: [], scriptCount: 0, advertisedMaps: 0, credentialSignatures: 0, publicApiResponses: 0 };
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin !== origin || !response.ok()) return;
    if (url.pathname.startsWith('/api/')) evidence.publicApiResponses++;
    if (response.request().resourceType() !== 'script' || scripts.has(url.href)) return;
    scripts.add(url.href);
    pending.push(response.text().then(body => {
      evidence.scriptCount++;
      if (/sourceMappingURL=/.test(body)) evidence.advertisedMaps++;
      if (/(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{36,}|sb_secret_[A-Za-z0-9_-]{20,})/.test(body)) evidence.credentialSignatures++;
    }));
  });
  for (const route of ['/', '/admin']) {
    const response = await page.goto(origin + route, { waitUntil: 'networkidle2', timeout: 90000 });
    if (response.status() !== 200 || new URL(page.url()).origin !== origin) throw new Error('Public page unavailable');
    const headers = response.headers();
    const storage = await page.evaluate(() => ({
      localKeys: localStorage.length, sessionKeys: sessionStorage.length,
      adminTokenPresent: [localStorage, sessionStorage].some(store => store.getItem('sai_nithin_admin_token') !== null),
    }));
    evidence.pages.push({ route, status: response.status(), storage, headers: Object.fromEntries([
      'content-security-policy', 'strict-transport-security', 'permissions-policy', 'x-content-type-options',
      'referrer-policy', 'x-frame-options', 'cache-control',
    ].map(name => [name, headers[name] ?? null])) });
    await Promise.all(pending);
  }
  console.log(JSON.stringify(evidence));
  if (!evidence.scriptCount || !evidence.publicApiResponses) throw new Error('Incomplete browser observation');
  if (evidence.credentialSignatures) throw new Error('Private review of served scripts required');
} finally {
  await browser.close();
}
