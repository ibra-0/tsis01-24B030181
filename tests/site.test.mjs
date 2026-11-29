import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { benchmark, links } from '../src/content/sources.mjs';

const require = createRequire(import.meta.url);
const assetRoot = fileURLToPath(new URL('../dist', import.meta.url));
const evidence = process.env.EVIDENCE_DIR;
const routes = {
  en: { home: '/', study: '/projects/soup-kernel/', name: 'Ibrakhim Razyyev' },
  ru: { home: '/ru/', study: '/ru/projects/soup-kernel/', name: 'Ибрахим Разыев' },
  kk: { home: '/kk/', study: '/kk/projects/soup-kernel/', name: 'Разыев Ибрахим' },
};
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
const axTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    const route = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    const file = resolve(assetRoot, `.${route}`);
    if (!file.startsWith(`${assetRoot}${sep}`)) throw new Error('Outside the build directory');
    const bytes = await readFile(file);
    response.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'text/plain' });
    response.end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});

let browser;
let base;

before(async () => {
  await new Promise((done, fail) => server.listen(0, '127.0.0.1', done).once('error', fail));
  base = `http://127.0.0.1:${server.address().port}`;
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const executablePath = process.env.CHROME_BIN || (existsSync(macChrome) ? macChrome : undefined);
  browser = await chromium.launch({ executablePath });
  console.log(`Browser ${browser.version()} | Node ${process.version} | ${new Date().toISOString()}`);
  if (evidence) await mkdir(evidence, { recursive: true });
});

after(async () => {
  await browser?.close();
  await new Promise((done) => server.close(done));
});

async function open(page, route) {
  const response = await page.goto(`${base}${route}`);
  assert.equal(response.status(), 200, route);
  await page.evaluate(() => document.fonts.ready);
}

async function assertLocalLinks(page) {
  const local = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((a) => a.href)
    .filter((value) => new URL(value).origin === location.origin));
  for (const url of new Set(local)) {
    const target = new URL(url);
    const response = await fetch(target);
    assert.equal(response.status, 200, url);
    if (target.hash) {
      const id = target.hash.slice(1);
      assert.ok((await response.text()).includes(`id="${id}"`), url);
    }
  }
}

async function checkAxe(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const result = await page.evaluate((tags) => window.axe.run({ runOnly: { type: 'tag', values: tags } }), axTags);
  assert.deepEqual(result.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]), []);
}

for (const [language, route] of Object.entries(routes)) {
  test(`${language} homepage has local navigation, projects, award, and direct contact links`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const failed = [];
    const pageErrors = [];
    page.on('response', (response) => { if (response.status() >= 400) failed.push(response.url()); });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    try {
      await open(page, route.home);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.locator('h1').count(), 1);
      assert.ok((await page.title()).includes(route.name));
      assert.equal(await page.locator('.languages [aria-current]').getAttribute('hreflang'), language);
      for (const code of Object.keys(routes)) {
        assert.ok(await page.getByRole('link', { name: new RegExp(`^${code.toUpperCase()} `) }).isVisible());
      }
      for (const side of ['before', 'after']) {
        const ratio = await page.locator(`.hero-data .${side} .graph-bar`).evaluate((bar) => bar.getBoundingClientRect().height / bar.parentElement.clientHeight);
        assert.ok(Math.abs(ratio - benchmark.time[side] / benchmark.time.max) < 0.002, `hero ${side} ratio ${ratio}`);
      }
      assert.equal(await page.locator('#projects .project').count(), 3);
      assert.equal(await page.locator('#achievements time').getAttribute('datetime'), '2023-02-21');
      assert.equal(await page.locator('#achievements article').count(), 3);
      for (const name of ['GitHub', 'LinkedIn', 'Telegram']) {
        assert.equal(await page.locator('.contact-links').getByText(name, { exact: true }).locator('..').getAttribute('href'), links[name]);
      }
      await assertLocalLinks(page);
      if (evidence && language === 'en') await page.screenshot({ path: join(evidence, '01-home-desktop.png') });
      await checkAxe(page);
      assert.deepEqual(failed, []);
      assert.deepEqual(pageErrors, []);
    } finally {
      await page.close();
    }
  });

  test(`${language} case study has proportional charts, sources, team and keyboard-accessible content`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    try {
      await open(page, route.study);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('#team .tags li').count(), 3);
      for (const [selector, value] of [['team', route.name], ['results', '10/10'], ['results', '79'], ['approach', 'SwiGLU']]) {
        assert.ok((await page.locator(`#${selector}`).innerText()).includes(value));
      }
      for (const name of ['code', 'demo', 'judging', 'results', 'checks', 'event']) {
        assert.equal(await page.locator(`.sources a[href="${links[name]}"]`).count(), 1);
      }
      for (const metric of ['time', 'memory']) {
        for (const side of ['before', 'after']) {
          const data = benchmark[metric];
          const bar = page.locator(`[data-metric="${metric}"] .${side} .graph-bar`);
          const ratio = await bar.evaluate((element) => element.getBoundingClientRect().width / element.parentElement.getBoundingClientRect().width);
          assert.ok(Math.abs(ratio - data[side] / data.max) < 0.001, `${metric} ${side} ratio ${ratio}`);
        }
      }
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'), '#main');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
      await assertLocalLinks(page);
      await checkAxe(page);
      if (evidence && language === 'en') {
        await page.locator('#results').screenshot({ path: join(evidence, '02-case-benchmarks.png') });
        await page.screenshot({ path: join(evidence, '04-case-full.png'), fullPage: true });
      }
    } finally {
      await page.close();
    }
  });
}

test('language switch preserves the page type with JavaScript disabled', async () => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await open(page, routes.en.home);
    await page.locator('.hero .primary').click();
    assert.equal(new URL(page.url()).pathname, `${routes.en.study}index.html`);
    for (const language of ['ru', 'kk', 'en']) {
      await page.locator(`.language[hreflang="${language}"]`).click();
      assert.equal(new URL(page.url()).pathname, `${routes[language].study}index.html`);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
    }
    await page.locator('.case-back').click();
    assert.equal(new URL(page.url()).hash, '#projects');
  } finally {
    await page.close();
  }
});

test('six pages reflow and the hero effect respects reduced motion', async () => {
  const page = await browser.newPage();
  try {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 1010 : 900 });
      for (const [language, { home, study }] of Object.entries(routes)) {
        for (const route of [home, study]) {
          await open(page, route);
          const sizes = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
          assert.ok(sizes[0] <= sizes[1] + 1, `${route} at ${width}px overflows to ${sizes[0]}px`);
          if (evidence && width === 390 && language === 'kk' && route === home) {
            await page.screenshot({ path: join(evidence, '03-kazakh-mobile.png') });
          }
        }
      }
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, routes.en.home);
    const stage = page.locator('.signal-stage');
    const transform = () => stage.evaluate((element) => getComputedStyle(element, '::before').transform);
    const resting = await transform();
    await page.locator('.hero .primary').hover();
    await page.waitForFunction((initial) => getComputedStyle(document.querySelector('.signal-stage'), '::before').transform !== initial, resting);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await transform(), resting);
  } finally {
    await page.close();
  }
});
