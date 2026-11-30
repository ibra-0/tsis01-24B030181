import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';
import { links } from '../website/content/sources.mjs';

const origin = new URL(process.env.SITE_URL ?? 'https://ibrakhim-razyyev.freedev.app/');
assert.equal(origin.protocol, 'https:');
const evidence = process.env.EVIDENCE_DIR;
const source = fileURLToPath(new URL('../src', import.meta.url));
const paths = { en: '/', ru: '/ru/', kk: '/kk/' };
const sections = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];
let desktop;
let mobile;

before(async () => {
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  desktop = await chromium.launch({ executablePath: process.env.CHROME_BIN || (existsSync(macChrome) ? macChrome : undefined) });
  mobile = await webkit.launch();
  if (evidence) await mkdir(evidence, { recursive: true });
  console.log(`${origin.origin} | Chromium ${desktop.version()} | WebKit ${mobile.version()} | ${new Date().toISOString()}`);
});

after(async () => {
  await desktop?.close();
  await mobile?.close();
});

async function open(page, language) {
  await page.goto(new URL(paths[language], origin).href, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-section="intro"] h1').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(new URL(page.url()).origin, origin.origin);
  assert.equal(await page.locator('html').getAttribute('lang'), language);
  assert.equal(await page.evaluate(() => isSecureContext), true);
}

for (const [index, [code, path]] of Object.entries(paths).entries()) {
  test(`T-${17 + index} hosted ${code}, desktop and mobile`, async () => {
    for (const [device, engine, options] of [
      ['desktop', desktop, { viewport: { width: 1440, height: 960 } }],
      ['mobile', mobile, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }],
    ]) {
      const page = await engine.newPage(options);
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
      });
      try {
        await open(page, code);
        assert.match(new URL(page.url()).pathname, new RegExp(`^${path}(index.html)?$`));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        for (const section of sections) assert.equal(await page.locator(`[data-section="${section}"]`).count(), 1);
        for (const target of Object.keys(paths)) assert.ok(await page.getByTestId(`lang-${target}`).isVisible());
        assert.equal(await page.getByRole('link', { name: 'ERP RAG Assistant', exact: true }).getAttribute('href'), links.erp);
        assert.equal(await page.locator('form, iframe, [src^="http:"], a[href^="http:"]').count(), 0);
        await page.locator('main img').evaluateAll((nodes) => Promise.all(nodes.map((image) => image.decode())));
        if (evidence) await page.screenshot({ path: join(evidence, `hosted-${code}-${device}.png`), animations: 'disabled' });
        const activate = (locator) => device === 'mobile' ? locator.tap() : locator.click();
        await activate(page.locator('label[for="bench-before"]'));
        assert.equal(await page.locator('#bench-before').isChecked(), true);
        await activate(page.locator('.primary-nav a[href="#projects"]'));
        assert.equal(new URL(page.url()).hash, '#projects');
        if (evidence && code === 'ru' && device === 'desktop') {
          await page.locator('#projects').screenshot({ path: join(evidence, 'hosted-erp-gallery.png'), animations: 'disabled' });
        }
        const next = { en: 'ru', ru: 'kk', kk: 'en' }[code];
        await activate(page.getByTestId(`lang-${next}`));
        await page.waitForFunction((language) => document.documentElement.lang === language, next);
        assert.equal(new URL(page.url()).hash, '#projects');
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
  });
}

test('T-20 the public HTML, assets and old case links match the upload tree', async () => {
  const page = await desktop.newPage();
  try {
    await open(page, 'en');
    for (const file of await readdir(source, { recursive: true, withFileTypes: true })) {
      if (!file.isFile() || file.name.startsWith('.')) continue;
      const path = join(file.parentPath, file.name).slice(source.length + 1);
      const response = await page.request.get(new URL(path, origin).href);
      assert.equal(response.status(), 200, path);
      assert.deepEqual(await response.body(), await readFile(join(source, path)), path);
    }
    for (const [code, path] of Object.entries(paths)) {
      await page.goto(new URL(`${path}projects/soup-kernel/`, origin).href);
      await page.waitForURL((url) => url.pathname === `${path}index.html` && url.hash === '#soup-kernel');
      assert.equal(await page.locator('html').getAttribute('lang'), code);
    }
  } finally {
    await page.close();
  }
});

test('T-21 HTTP redirects to the HTTPS portfolio', async () => {
  const page = await desktop.newPage();
  try {
    await open(page, 'en');
    const http = new URL(origin);
    http.protocol = 'http:';
    const response = await page.request.get(http.href, { maxRedirects: 0 });
    assert.equal(response.status(), 301);
    assert.equal(new URL(response.headers().location, http).origin, origin.origin);
  } finally {
    await page.close();
  }
});
