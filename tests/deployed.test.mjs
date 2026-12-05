import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(15000);
  await page.goto(new URL(paths[language], origin).href, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-section="intro"] h1').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(new URL(page.url()).origin, origin.origin);
  assert.equal(await page.locator('html').getAttribute('lang'), language);
  assert.equal(await page.evaluate(() => isSecureContext), true);
}

for (const [index, [code, path]] of Object.entries(paths).entries()) {
  test(`T-${17 + index} hosted ${code}, desktop and mobile`, { timeout: 90000 }, async () => {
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
        const portrait = page.locator('[data-section="intro"] [data-portrait] img');
        assert.ok(await portrait.isVisible());
        assert.ok((await portrait.getAttribute('alt')).trim());
        assert.equal(await page.getByRole('link', { name: 'ERP RAG Assistant', exact: true }).getAttribute('href'), links.erp);
        assert.equal(await page.locator('form, iframe, [src^="http:"], a[href^="http:"]').count(), 0);
        for (const image of await page.locator('main img').all()) {
          await image.scrollIntoViewIfNeeded();
          await page.waitForFunction((node) => node.complete && node.naturalWidth > 0, await image.elementHandle());
        }
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        if (evidence) await page.screenshot({ path: join(evidence, `hosted-${code}-${device}.png`), animations: 'disabled' });
        const activate = (locator) => device === 'mobile' ? locator.tap() : locator.click();
        await activate(page.locator('label[for="bench-before"]'));
        assert.equal(await page.locator('#bench-before').isChecked(), true);
        await activate(page.locator('label[for="bench-after"]'));
        assert.equal(await page.locator('#bench-after').isChecked(), true);
        await activate(page.locator('.primary-nav a[href="#projects"]'));
        assert.equal(new URL(page.url()).hash, '#projects');
        if (evidence && code === 'ru') {
          await page.locator('#projects .featured').screenshot({
            path: join(evidence, `hosted-decentrathon-${device}.png`),
            animations: 'disabled',
            style: '.header { position: static; }',
          });
        }
        if (evidence && code === 'ru' && device === 'desktop') {
          await page.locator('#projects').screenshot({ path: join(evidence, 'hosted-erp-gallery.png'), animations: 'disabled' });
        }
        await activate(page.locator('[data-erp-preview]'));
        const preview = page.getByRole('dialog');
        await preview.waitFor({ state: 'visible' });
        const screenshot = await preview.locator('img').evaluate(async (image) => {
          await image.decode();
          return image.currentSrc;
        });
        assert.match(screenshot, new RegExp(`erp-preview-${device}\\.webp$`));
        await activate(preview.locator('[data-close-preview]'));
        await preview.waitFor({ state: 'hidden' });
        const next = { en: 'ru', ru: 'kk', kk: 'en' }[code];
        await activate(page.getByTestId(`lang-${next}`));
        await page.waitForFunction((language) => document.documentElement.lang === language, next);
        assert.equal(new URL(page.url()).hash, '#projects');
        await activate(page.locator('.case-nav a[href="#results"]'));
        await page.waitForFunction(() => document.querySelector('.case-nav [aria-current="location"]')?.hash === '#results');
        if (evidence && code === 'en' && device === 'desktop') {
          await page.locator('.case-results').screenshot({ path: join(evidence, 'hosted-case-results.png'), animations: 'disabled' });
        }
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
  });
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function assertImageMatches(page, file, mediaType, uploaded, served) {
  const urls = [uploaded, served].map((bytes) => `data:${mediaType};base64,${bytes.toString('base64')}`);
  const { originalSize, servedSize, difference } = await page.evaluate(async ([original, served]) => {
    async function sample(url) {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, 64, 64);
      return { size: [image.naturalWidth, image.naturalHeight], pixels: context.getImageData(0, 0, 64, 64).data };
    }
    const first = await sample(original);
    const second = await sample(served);
    const total = first.pixels.reduce((delta, value, index) => delta + Math.abs(value - second.pixels[index]), 0);
    return { originalSize: first.size, servedSize: second.size, difference: total / first.pixels.length };
  }, urls);
  assert.deepEqual(servedSize, originalSize, file);
  assert.ok(difference < 4, `${file} mean color difference ${difference} exceeds 4`);
  console.log(`Image ${file}: ${servedSize.join('×')}, mean RGBA difference ${difference.toFixed(3)}/255`);
}

test('T-20 public documents and fonts match the upload, images decode, and case redirects resolve', { timeout: 90000 }, async () => {
  const page = await desktop.newPage();
  try {
    await open(page, 'en');
    for (const file of await readdir(source, { recursive: true, withFileTypes: true })) {
      if (!file.isFile() || file.name.startsWith('.')) continue;
      const path = join(file.parentPath, file.name).slice(source.length + 1);
      const response = await page.request.get(new URL(path, origin).href, { timeout: 12000 });
      assert.equal(response.status(), 200, path);
      const uploaded = await readFile(join(source, path));
      const served = await response.body();
      const format = /\.(png|webp)$/.exec(path)?.[1];
      if (format) {
        const mediaType = `image/${format}`;
        assert.match(response.headers()['content-type'] ?? '', new RegExp(mediaType));
        await assertImageMatches(page, path, mediaType, uploaded, served);
      } else {
        assert.equal(sha256(served), sha256(uploaded), path);
      }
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

test('T-21 HTTP redirects to the HTTPS portfolio', { timeout: 35000 }, async () => {
  const page = await desktop.newPage();
  try {
    await open(page, 'en');
    const http = new URL(origin);
    http.protocol = 'http:';
    const response = await page.request.get(http.href, { maxRedirects: 0, timeout: 12000 });
    assert.equal(response.status(), 301);
    assert.equal(new URL(response.headers().location, http).origin, origin.origin);
  } finally {
    await page.close();
  }
});

test('T-33 the live portrait sequence completes without blocking the portfolio', { timeout: 70000 }, async () => {
  const devices = [
    [desktop, { viewport: { width: 1440, height: 960 } }, 9],
    [mobile, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }, 5],
  ];
  for (const [engine, options, count] of devices) {
    const page = await engine.newPage(options);
    try {
      await open(page, 'en');
      await page.locator('[data-portrait] img').evaluate((image) => image.decode());
      await page.reload({ waitUntil: 'domcontentloaded' });
      const playing = page.locator('[data-intro="playing"]');
      await playing.waitFor();
      assert.equal(await playing.locator('.intro-fragment').count(), count);
      assert.ok(await page.getByTestId('lang-kk').isVisible());
      await page.locator('[data-intro="settled"]').waitFor();
      assert.equal(await page.locator('.intro-fragment').count(), 0);
    } finally {
      await page.close();
    }
  }
});
