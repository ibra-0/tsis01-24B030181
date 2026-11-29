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
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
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
  test(`${language} one-page portfolio has accessible navigation, GitHub project titles, and contacts`, async () => {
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
      assert.equal(await page.locator('#projects .project').count(), 3);
      assert.deepEqual(await page.locator('#projects .project-title a').evaluateAll((titles) => titles.map((title) => title.href)), [
        links.code, links.rental, links.football, links.imdb,
      ]);
      assert.equal(await page.locator('.hero .primary').getAttribute('href'), '#soup-kernel');
      assert.equal(await page.locator('#soup-kernel h2').count(), 1);
      assert.equal(await page.locator('#achievements time').getAttribute('datetime'), '2023-02-21');
      assert.equal(await page.locator('#achievements article').count(), 3);
      for (const name of ['GitHub', 'LinkedIn', 'Telegram']) {
        assert.equal(await page.locator('.contact-links').getByText(name, { exact: true }).locator('..').getAttribute('href'), links[name]);
      }
      await assertLocalLinks(page);
      if (evidence && language === 'en') {
        await page.locator('.hero-art img').evaluate((image) => image.decode());
        await page.screenshot({ path: join(evidence, '01-home-desktop.png'), animations: 'disabled' });
      }
      await checkAxe(page);
      assert.deepEqual(failed, []);
      assert.deepEqual(pageErrors, []);
    } finally {
      await page.close();
    }
  });

  test(`${language} case anchors, archived charts, and old case links work`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    try {
      await open(page, route.home);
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
      if (evidence && language === 'en') {
        await page.locator('#results').screenshot({ path: join(evidence, '02-case-benchmarks.png'), animations: 'disabled' });
        await page.locator('#projects').scrollIntoViewIfNeeded();
        await page.locator('.project-visual img').evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
        await page.locator('#projects').screenshot({ path: join(evidence, '04-selected-projects.png'), animations: 'disabled' });
      }
      await page.goto(`${base}${route.study}`);
      await page.waitForURL((url) => url.pathname === `${route.home}index.html` && url.hash === '#soup-kernel');
      assert.equal(await page.locator('html').getAttribute('lang'), language);
    } finally {
      await page.close();
    }
  });
}

test('navigation, translations, and benchmark switching work with JavaScript disabled', async () => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await open(page, routes.en.home);
    await page.locator('.hero .primary').click();
    assert.equal(new URL(page.url()).pathname, routes.en.home);
    assert.equal(new URL(page.url()).hash, '#soup-kernel');
    for (const language of ['ru', 'kk', 'en']) {
      await page.locator(`.language[hreflang="${language}"]`).click();
      assert.equal(new URL(page.url()).pathname, `${routes[language].home}index.html`);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
    }
    assert.ok(await page.locator('#bench-after').isChecked());
    assert.match(await page.locator('.bench-values.after dd').first().innerText(), /73\.11 s/);
    await page.locator('label[for="bench-before"]').click();
    assert.ok(await page.locator('#bench-before').isChecked());
    assert.ok(await page.locator('.bench-values.before').isVisible());
    assert.ok(!(await page.locator('.bench-values.after').isVisible()));
    assert.match(await page.locator('.bench-values.before dd').first().innerText(), /106\.97 s/);
  } finally {
    await page.close();
  }
});

test('three language versions reflow and pointer motion respects reduced motion', async () => {
  const page = await browser.newPage();
  try {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 1010 : 900 });
      for (const [language, { home }] of Object.entries(routes)) {
        await open(page, home);
        const sizes = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        assert.ok(sizes[0] <= sizes[1] + 1, `${home} at ${width}px overflows to ${sizes[0]}px`);
        if (evidence && width === 390 && language === 'kk') {
          await page.locator('.hero-art img').evaluate((image) => image.decode());
          await page.screenshot({ path: join(evidence, '03-kazakh-mobile.png'), animations: 'disabled' });
        }
      }
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, routes.en.home);
    await page.locator('.hero-art').hover({ position: { x: 110, y: 100 } });
    await page.waitForFunction(() => document.querySelector('.hero-art').style.getPropertyValue('--float-x') !== '');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('.hero-art').style.getPropertyValue('--float-x') === '');
    assert.equal(await page.locator('.hero-art img').evaluate((image) => getComputedStyle(image).transform), 'none');
  } finally {
    await page.close();
  }
});

test('keyboard benchmark, section progress, language anchor, and project click work', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  try {
    await open(page, routes.en.home);
    await page.locator('#bench-after').focus();
    await page.keyboard.press('ArrowLeft');
    assert.ok(await page.locator('#bench-before').isChecked());
    assert.match(await page.locator('[data-benchmark-status]').textContent(), /106\.97 s/);
    assert.ok(await page.locator('.art-sweep').evaluate((effect) => effect.getAnimations().length > 0));
    if (evidence) await page.locator('.benchmark-preview').screenshot({ path: join(evidence, '05-benchmark-interaction.png'), animations: 'disabled' });

    await page.locator('.primary-nav a[href="#projects"]').click();
    await page.waitForFunction(() => document.querySelector('.primary-nav a[href="#projects"]').getAttribute('aria-current') === 'location');
    assert.match(await page.locator('.scroll-progress span').getAttribute('style'), /scaleX\(0\.\d+/);
    await page.locator('.language[hreflang="ru"]').click();
    assert.equal(new URL(page.url()).hash, '#projects');

    await page.route(links.football, (route) => route.fulfill({ status: 200, body: 'Verified target URL' }));
    await page.getByRole('link', { name: 'Football Club Manager' }).click();
    assert.equal(page.url(), links.football);
  } finally {
    await page.close();
  }
});
