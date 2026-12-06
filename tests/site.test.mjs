import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';
import { benchmark, links } from '../website/content/sources.mjs';

const require = createRequire(import.meta.url);
const assetRoot = fileURLToPath(new URL('../src', import.meta.url));
const evidence = process.env.EVIDENCE_DIR;
const requiredSections = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];
const routes = {
  en: {
    home: '/', study: '/projects/soup-kernel/', name: 'Ibrakhim Razyyev',
    education: /KBTU.+Information Systems/s, subjects: /Software Engineering.+AI Fundamentals/s,
  },
  ru: {
    home: '/ru/', study: '/ru/projects/soup-kernel/', name: 'Ибрахим Разыев',
    education: /КБТУ.+Информационные системы/s, subjects: /Программная инженерия.+Основы искусственного интеллекта/s,
  },
  kk: {
    home: '/kk/', study: '/kk/projects/soup-kernel/', name: 'Разыев Ибрахим',
    education: /ҚБТУ.+Ақпараттық жүйелер/s, subjects: /Бағдарламалық инженерия.+Жасанды интеллект негіздері/s,
  },
};
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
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
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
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

for (const [index, [language, route]] of Object.entries(routes).entries()) {
  test(`T-0${index + 1} ${language}: localized sections, project titles, and contacts`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const failed = [];
    const pageErrors = [];
    page.on('response', (response) => { if (response.status() >= 400) failed.push(response.url()); });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    try {
      await open(page, route.home);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.getByRole('heading', { level: 1, name: route.name, exact: true }).count(), 1);
      assert.ok((await page.title()).includes(route.name));
      assert.equal(await page.locator('meta[charset]').getAttribute('charset'), 'utf-8');
      assert.match(await page.locator('meta[name="viewport"]').getAttribute('content'), /width=device-width/);
      assert.equal(await page.locator('.languages [aria-current]').getAttribute('hreflang'), language);
      for (const code of Object.keys(routes)) {
        const control = page.getByTestId(`lang-${code}`);
        assert.ok(await control.isVisible());
        assert.match(await control.getAttribute('aria-label'), new RegExp(`^${code.toUpperCase()} `));
      }
      for (const section of requiredSections) {
        const sectionElement = page.locator(`[data-section="${section}"]`);
        assert.equal(await sectionElement.count(), 1, section);
        assert.ok((await sectionElement.innerText()).trim().length > 20, section);
      }
      const education = await page.locator('[data-section="education"]').innerText();
      assert.match(education, /Tamos Education/);
      assert.match(education, route.education);
      assert.match(await page.locator('[data-section="subjects"]').innerText(), route.subjects);
      assert.equal(await page.locator('#projects .project').count(), 3);
      assert.deepEqual(await page.locator('#projects .project-title a').evaluateAll((titles) => titles.map((title) => title.href)), [
        links.code, links.erp, links.rental, links.imdb,
      ]);
      assert.equal(await page.locator('.hero .primary').getAttribute('href'), '#soup-kernel');
      assert.equal(await page.locator('#soup-kernel h2').count(), 1);
      assert.equal(await page.locator('#achievements time').getAttribute('datetime'), '2023-02-21');
      assert.equal(await page.locator('#achievements article').count(), 3);
      for (const name of ['GitHub', 'LinkedIn', 'Telegram']) {
        assert.equal(await page.locator('.contact-links').getByText(name, { exact: true }).locator('..').getAttribute('href'), links[name]);
      }
      await assertLocalLinks(page);
      const images = await page.locator('main img').all();
      assert.equal(images.length, 5);
      for (const image of images) {
        await image.scrollIntoViewIfNeeded();
        assert.ok(await image.evaluate(async (element) => {
          await element.decode();
          return element.alt.trim() && element.naturalWidth > 0;
        }));
      }
      assert.ok((await page.locator('[data-portrait] img').getAttribute('alt')).includes(route.name));
      if (evidence && language === 'en') {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.screenshot({ path: join(evidence, '01-home-desktop.png'), animations: 'disabled' });
      }
      await checkAxe(page);
      assert.deepEqual(failed, []);
      assert.deepEqual(pageErrors, []);
    } finally {
      await page.close();
    }
  });

  test(`T-0${index + 4} ${language}: archived charts, evidence, and previous case URL`, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    try {
      await open(page, route.home);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('#team .tags li').count(), 3);
      for (const [selector, value] of [['team', route.name], ['results', '10/10'], ['results', '79'], ['approach', 'SwiGLU']]) {
        assert.ok((await page.locator(`#${selector}`).innerText()).includes(value));
      }
      for (const name of ['code', 'demo', 'results', 'checks', 'event']) {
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

test('T-07 JavaScript-disabled portrait, navigation, languages, and benchmark', async () => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await open(page, routes.en.home);
    assert.equal(await page.locator('[data-portrait] img').evaluate(async (image) => {
      await image.decode();
      return image.naturalWidth;
    }), 1040);
    await page.locator('.hero .primary').click();
    assert.equal(new URL(page.url()).pathname, routes.en.home);
    assert.equal(new URL(page.url()).hash, '#soup-kernel');
    for (const language of ['ru', 'kk', 'en']) {
      await page.getByTestId(`lang-${language}`).click();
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

test('T-08 all languages reflow and show the full benchmark artwork from 320 CSS pixels', async () => {
  const page = await browser.newPage();
  try {
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 375 ? 900 : 810 });
      for (const [language, { home }] of Object.entries(routes)) {
        await open(page, home);
        const sizes = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        assert.ok(sizes[0] <= sizes[1] + 1, `${home} at ${width}px overflows to ${sizes[0]}px`);
        const artworkFits = await page.locator('.benchmark-art img').evaluate((image) => {
          const { width, height } = image.getBoundingClientRect();
          const previewWidth = image.closest('.benchmark-preview').getBoundingClientRect().width;
          const sourceRatio = Number(image.getAttribute('height')) / Number(image.getAttribute('width'));
          return Math.abs(width - previewWidth) < 1 && Math.abs(height - width * sourceRatio) < 1;
        });
        assert.ok(artworkFits, `The benchmark artwork does not fill its column at its original ratio in ${language} at ${width}px`);
        const nameFits = await page.locator('h1').evaluate((heading) => {
          const text = heading.firstChild;
          const bounds = heading.getBoundingClientRect();
          const range = document.createRange();
          return [...text.textContent.matchAll(/\S+/g)].every((word) => {
            range.setStart(text, word.index);
            range.setEnd(text, word.index + word[0].length);
            const rects = range.getClientRects();
            return rects.length === 1 && rects[0].left >= bounds.left - 1 && rects[0].right <= bounds.right + 1;
          });
        });
        assert.ok(nameFits, `The name exceeds its column in ${language} at ${width}px`);
        const coverFits = await page.evaluate(() => {
          const title = document.querySelector('.hero h1').getBoundingClientRect();
          const copy = document.querySelector('.hero-copy').getBoundingClientRect();
          const controls = document.querySelector('.portrait-controls').getBoundingClientRect();
          return copy.top >= title.bottom - 1 && controls.left >= -1 && controls.right <= innerWidth + 1;
        });
        assert.ok(coverFits, `The cover text or controls overlap or clip in ${language} at ${width}px`);
        for (const code of Object.keys(routes)) assert.ok(await page.getByTestId(`lang-${code}`).isVisible());
        if (evidence && width === 375 && language === 'kk') {
          await page.locator('[data-portrait] img').evaluate((image) => image.decode());
          await page.screenshot({ path: join(evidence, '03-kazakh-mobile.png'), animations: 'disabled' });
        }
      }
    }
  } finally {
    await page.close();
  }
});

test('T-09 portrait introduction and pointer effects respect reduced motion', async () => {
  const page = await browser.newPage();
  try {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, routes.en.home);
    const portrait = page.locator('[data-portrait]');
    const art = page.locator('.benchmark-art');
    await page.locator('.hero[data-intro="playing"]').waitFor();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.hero[data-intro="settled"]').waitFor();
    assert.equal(await portrait.locator('.intro-fragment').count(), 0);
    assert.equal(await portrait.locator('[data-portrait-lock]').evaluate((frame) => frame.getAnimations().length), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await portrait.hover();
    await page.waitForFunction(() => document.querySelector('[data-portrait]').style.getPropertyValue('--pointer-x') !== '');
    await art.hover();
    await page.waitForFunction(() => document.querySelector('.benchmark-art').style.getPropertyValue('--pointer-x') !== '');
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.benchmark-art'), '::after').opacity) > 0);
    const artTransform = () => art.locator('img').evaluate((image) => getComputedStyle(image).transform);
    assert.equal(await artTransform(), 'none');
    assert.equal(await portrait.evaluate((frame) => frame.style.getPropertyValue('--pointer-x')), '');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('.benchmark-art').style.getPropertyValue('--pointer-x') === '');
    assert.equal(await portrait.locator('.portrait-frame').evaluate((frame) => getComputedStyle(frame).transform), 'none');
    assert.equal(await artTransform(), 'none');
  } finally {
    await page.close();
  }
});

test('T-10 keyboard benchmark, section progress, and language anchor', async () => {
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
    await page.getByTestId('lang-ru').click();
    assert.equal(new URL(page.url()).hash, '#projects');
  } finally {
    await page.close();
  }
});

test('T-11 ERP project title is the direct GitHub link in each locale', async () => {
  const page = await browser.newPage();
  try {
    await page.route(links.erp, (route) => route.fulfill({ status: 200, body: 'Navigation destination stub' }));
    for (const { home } of Object.values(routes)) {
      await open(page, home);
      const title = page.getByRole('link', { name: 'ERP RAG Assistant', exact: true });
      assert.equal(await title.getAttribute('href'), links.erp);
      await title.click();
      assert.equal(page.url(), links.erp);
    }
  } finally {
    await page.close();
  }
});

test('T-12 activities show the correct published awards and sports', async () => {
  const page = await browser.newPage();
  const snippets = {
    en: [/jiu-jitsu championship/i, /bronze medal/i, /seven years of judo/i],
    ru: [/чемпионат Казахстана по джиу-джитсу/i, /бронзовая медаль/i, /семь лет занятий дзюдо/i],
    kk: [/джиу-джитсудан Қазақстан чемпионаты/i, /қола медаль/i, /жеті жылдық дзюдо/i],
  };
  try {
    for (const [language, { home }] of Object.entries(routes)) {
      await open(page, home);
      const activities = page.locator('[data-section="activities"]');
      assert.equal(await activities.locator('time').getAttribute('datetime'), '2023-02-21');
      for (const snippet of snippets[language]) assert.match(await activities.innerText(), snippet);
    }
  } finally {
    await page.close();
  }
});

test('T-13 static pages have approved contact links and no input collection or third-party requests', async () => {
  const page = await browser.newPage();
  const resourceOrigins = new Set();
  page.on('request', (request) => resourceOrigins.add(new URL(request.url()).origin));
  try {
    for (const { home } of Object.values(routes)) {
      await open(page, home);
      assert.equal(await page.locator('form, iframe, input:not([type=radio])').count(), 0);
      const contacts = await page.locator('.contact-links a').evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
      assert.deepEqual(contacts, [links.GitHub, links.LinkedIn, links.Telegram]);
      assert.equal(await page.locator('a[href^="http:"], [src^="http:"]').count(), 0);
      assert.equal(await page.locator('[data-section="privacy"]').count(), 1);
      assert.deepEqual(await page.context().cookies(), []);
    }
    assert.deepEqual([...resourceOrigins], [base]);
  } finally {
    await page.close();
  }
});

test('T-14 missing local URLs return 404 and allow navigation back', async () => {
  const page = await browser.newPage();
  try {
    await open(page, routes.en.home);
    const missing = await page.goto(`${base}/nonexistent-tsis-test/`);
    assert.equal(missing.status(), 404);
    await page.goBack();
    assert.equal(new URL(page.url()).pathname, '/');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  } finally {
    await page.close();
  }
});

test('T-15 WebKit renders all languages at 375px and handles touch and language links', async () => {
  const engine = await webkit.launch();
  console.log(`WebKit ${engine.version()}`);
  try {
    const page = await engine.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    await open(page, routes.en.home);
    for (const code of ['ru', 'kk', 'en']) {
      await page.getByTestId(`lang-${code}`).tap();
      await page.waitForURL((url) => url.pathname === `${routes[code].home}index.html`);
      assert.equal(await page.locator('html').getAttribute('lang'), code);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.locator('label[for="bench-before"]').tap();
      assert.ok(await page.locator('#bench-before').isChecked());
    }
    if (evidence) await page.screenshot({ path: join(evidence, '06-webkit-mobile.png'), animations: 'disabled' });
  } finally {
    await engine.close();
  }
});

test('T-24 benchmark meters animate between archived values and respect reduced motion', async () => {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  try {
    await open(page, '/');
    const [time, memory] = await page.locator('.bench-meter').all();
    const scales = () => Promise.all([time, memory].map((meter) => meter.evaluate((node) => (
      new DOMMatrixReadOnly(getComputedStyle(node, '::before').transform).a
    ))));
    assert.deepEqual(await scales(), [0.60925, 0.41533]);
    await page.locator('label[for="bench-before"]').click();
    assert.ok(await page.evaluate(() => document.getAnimations().some((animation) => (
      animation.transitionProperty === 'transform' && animation.effect.target.matches('.bench-meter')
    ))));
    await page.waitForFunction(() => {
      const meter = document.querySelector('.bench-meter');
      return new DOMMatrixReadOnly(getComputedStyle(meter, '::before').transform).a === 0.89142;
    });
    assert.deepEqual(await scales(), [0.89142, 0.9975]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('label[for="bench-after"]').click();
    assert.deepEqual(await scales(), [0.60925, 0.41533]);
    assert.equal(await memory.evaluate((node) => getComputedStyle(node, '::before').transitionDuration), '0s');
  } finally {
    await page.close();
  }
});

test('T-25 the ERP title points to GitHub and the preview supports keyboard and Escape', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    await open(page, '/ru/');
    const previewLink = page.getByRole('link', { name: 'Увеличить скриншот', exact: true });
    const dialog = page.getByRole('dialog', { name: 'Интерфейс ERP RAG Assistant' });
    assert.equal(await page.getByRole('link', { name: 'ERP RAG Assistant', exact: true }).getAttribute('href'), links.erp);
    await previewLink.focus();
    await page.keyboard.press('Enter');
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await page.locator(':focus').getAttribute('aria-label'), 'Закрыть просмотр');
    await dialog.locator('img').evaluate((image) => image.decode());
    await checkAxe(page);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.ok(await previewLink.evaluate((node) => node === document.activeElement));
  } finally {
    await page.close();
  }
});

test('T-26 the touch preview uses the real mobile screenshot and exposes an image fallback', async () => {
  const engine = await webkit.launch();
  try {
    const page = await engine.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    await open(page, '/kk/');
    await page.getByTestId('lang-ru').tap();
    await page.getByRole('link', { name: 'Увеличить скриншот', exact: true }).tap();
    const dialog = page.getByRole('dialog', { name: 'Интерфейс ERP RAG Assistant' });
    await dialog.waitFor({ state: 'visible' });
    assert.match(await dialog.locator('img').evaluate(async (image) => {
      await image.decode();
      await document.fonts.ready;
      return image.currentSrc;
    }), /erp-preview-mobile\.webp$/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await dialog.getByRole('button', { name: 'Закрыть просмотр' }).tap();
    await dialog.waitFor({ state: 'hidden' });

    const fallback = await engine.newPage({ javaScriptEnabled: false });
    await open(fallback, '/');
    await fallback.getByRole('link', { name: 'Enlarge screenshot', exact: true }).click();
    assert.match(fallback.url(), /erp-preview-desktop\.webp$/);
  } finally {
    await engine.close();
  }
});

test('T-27 case navigation highlights the current stage and the bars draw on entry', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' });
  try {
    await open(page, '/ru/');
    await page.evaluate(() => {
      document.addEventListener('animationstart', (event) => {
        if (event.animationName === 'draw-measurement') event.target.dataset.chartAnimated = 'true';
      });
    });
    for (const section of ['challenge', 'approach', 'results']) {
      await page.locator(`.case-nav a[href="#${section}"]`).click();
      await page.waitForFunction((name) => (
        document.querySelector('.case-nav [aria-current="location"]')?.hash === `#${name}`
      ), section);
    }
    const measurements = page.locator('.graph-bar');
    await page.waitForFunction(() => document.querySelectorAll('.graph-bar[data-chart-animated]').length === 4);
    assert.equal(await measurements.count(), 4);
    assert.ok(await page.locator('.case-nav').evaluate((nav) => (
      Math.abs(nav.getBoundingClientRect().top - document.querySelector('.header').getBoundingClientRect().bottom) <= 1
    )));
    const marker = page.locator('.case-nav-indicator');
    const markerWidth = await marker.evaluate((indicator) => parseFloat(indicator.style.getPropertyValue('--case-link-width')));
    assert.equal(markerWidth, await page.locator('.case-nav a[href="#results"]').evaluate((anchor) => anchor.offsetWidth));

    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await measurements.first().evaluate((bar) => getComputedStyle(bar, '::before').animationName), 'none');
  } finally {
    await page.close();
  }
});

test('T-28 Gravity Collapse assembles nine nonblocking fragments and settles', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    await open(page, '/');
    const playing = page.locator('[data-intro="playing"]');
    await playing.waitFor();
    const layer = playing.locator('[data-intro-fragments]');
    assert.equal(await layer.locator('.intro-fragment').count(), 9);
    assert.equal(await layer.getAttribute('aria-hidden'), 'true');
    assert.equal(await layer.evaluate((element) => getComputedStyle(element).pointerEvents), 'none');
    assert.ok(await page.getByRole('link', { name: 'Decentrathon case study' }).isVisible());
    assert.ok(await page.getByTestId('lang-kk').isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const longest = await layer.evaluate((node) => Math.max(
      ...node.getAnimations({ subtree: true }).map((animation) => animation.effect.getComputedTiming().endTime),
    ));
    assert.ok(longest > 0 && longest <= 3000);
    await page.locator('[data-intro="settled"]').waitFor();
    assert.equal(await page.locator('.intro-fragment').count(), 0);
    assert.equal(await page.locator('[data-intro-skip]').isVisible(), false);
  } finally {
    await page.close();
  }
});

test('T-29 localized skip gives keyboard focus back to the case link', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    await open(page, '/ru/');
    const skip = page.getByRole('button', { name: 'Пропустить вступление' });
    await skip.waitFor();
    await skip.evaluate((button) => button.focus({ preventScroll: true }));
    await page.keyboard.press('Enter');
    await page.locator('[data-intro="settled"]').waitFor();
    assert.equal(await page.locator(':focus').getAttribute('href'), '#soup-kernel');
    assert.equal(await page.locator('.intro-fragment').count(), 0);
  } finally {
    await page.close();
  }
});

test('T-30 scrolling and locale links remain available during the intro', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    await open(page, '/');
    await page.locator('[data-intro="playing"]').waitFor();
    await page.evaluate(() => window.scrollTo({ top: 185, behavior: 'instant' }));
    await page.locator('[data-intro="settled"]').waitFor();
    assert.equal(await page.evaluate(() => scrollY), 185);
    await open(page, '/ru/');
    await page.locator('[data-intro="playing"]').waitFor();
    await page.getByTestId('lang-kk').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'kk');
    await page.goto('about:blank');
    await open(page, '/kk/index.html#projects');
    assert.equal(new URL(page.url()).hash, '#projects');
    assert.equal(await page.locator('[data-intro]').getAttribute('data-intro'), 'static');
  } finally {
    await page.close();
  }
});

test('T-31 a late portrait request leaves the static cover and main actions available', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  let allowImage;
  const pendingImage = new Promise((resolve) => { allowImage = resolve; });
  await page.route('**/ibrakhim-portrait.webp', async (route) => {
    await pendingImage;
    await route.continue();
  });
  try {
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    assert.ok(await page.getByRole('heading', { name: routes.en.name }).isVisible());
    assert.ok(await page.getByRole('link', { name: 'Decentrathon case study' }).isVisible());
    await page.locator('[data-intro="settled"]').waitFor();
    assert.equal(await page.locator('.intro-fragment').count(), 0);
    allowImage();
    await page.locator('[data-portrait] img').evaluate((image) => image.decode());
    assert.equal(await page.locator('[data-intro]').getAttribute('data-intro'), 'settled');
  } finally {
    allowImage();
    await page.close();
  }
});

test('T-32 WebKit touch intro uses five fragments and reduced motion starts static', async () => {
  const engine = await webkit.launch();
  const phone = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true };
  try {
    const page = await engine.newPage(phone);
    await open(page, '/kk/');
    const playing = page.locator('[data-intro="playing"]');
    await playing.waitFor();
    const layer = playing.locator('[data-intro-fragments]');
    assert.equal(await layer.locator('.intro-fragment').count(), 5);
    const longest = await layer.evaluate((node) => Math.max(
      ...node.getAnimations({ subtree: true }).map((animation) => animation.effect.getComputedTiming().endTime),
    ));
    assert.ok(longest > 0 && longest <= 1500);
    await playing.getByRole('button', { name: 'Кіріспені өткізу' }).tap();
    await page.locator('[data-intro="settled"]').waitFor();
    const reduced = await engine.newPage({ ...phone, reducedMotion: 'reduce' });
    await open(reduced, '/kk/');
    assert.equal(await reduced.locator('[data-intro]').getAttribute('data-intro'), 'static');
    assert.ok(await reduced.locator('[data-portrait] img').isVisible());
    assert.equal(await reduced.locator('.intro-fragment').count(), 0);
  } finally {
    await engine.close();
  }
});

test('T-34 localized replay and color controls work with keyboard and reduced motion', async () => {
  const labels = {
    en: ['Color photograph', 'Replay introduction'],
    ru: ['Цветное фото', 'Повторить вступление'],
    kk: ['Түсті фото', 'Кіріспені қайталау'],
  };
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    for (const [language, [colorLabel, replayLabel]] of Object.entries(labels)) {
      await open(page, routes[language].home);
      await page.locator('[data-intro="settled"]').waitFor();
      const color = page.getByRole('button', { name: colorLabel });
      const replay = page.getByRole('button', { name: replayLabel });
      await color.focus();
      await page.keyboard.press('Space');
      assert.equal(await color.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('[data-portrait]').getAttribute('data-color'), 'on');
      await page.keyboard.press('Space');
      assert.equal(await color.getAttribute('aria-pressed'), 'false');
      await replay.focus();
      await page.keyboard.press('Enter');
      await page.locator('[data-intro="playing"]').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('[data-intro="settled"]').waitFor();
      assert.equal(await page.locator('.intro-fragment').count(), 0);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('[data-replay]').disabled);
    assert.ok(await page.getByRole('button', { name: labels.kk[1] }).isDisabled());
    await page.getByRole('button', { name: labels.kk[0] }).click();
    assert.equal(await page.locator('[data-portrait]').getAttribute('data-color'), 'on');
  } finally {
    await page.close();
  }
});

test('T-35 pointer and touch visitors can reveal the portrait color', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const engine = await webkit.launch();
  try {
    await open(page, '/');
    await page.locator('[data-intro="settled"]').waitFor();
    const frame = page.locator('.portrait-frame');
    await frame.hover({ position: { x: 80, y: 100 } });
    assert.ok(await frame.evaluate((element) => element.classList.contains('is-pointed')));
    assert.match(await frame.evaluate((element) => element.style.getPropertyValue('--reveal-x')), /%$/);
    await page.mouse.move(2, 2);
    assert.equal(await frame.evaluate((element) => element.classList.contains('is-pointed')), false);

    const phone = await engine.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    await open(phone, '/ru/');
    await phone.locator('[data-intro="settled"]').waitFor();
    const color = phone.getByRole('button', { name: 'Цветное фото' });
    await color.tap();
    assert.equal(await color.getAttribute('aria-pressed'), 'true');
    await color.tap();
    assert.equal(await color.getAttribute('aria-pressed'), 'false');
    await phone.getByRole('button', { name: 'Повторить вступление' }).tap();
    await phone.locator('[data-intro="playing"]').waitFor();
    await phone.getByRole('button', { name: 'Пропустить вступление' }).tap();
    await phone.locator('[data-intro="settled"]').waitFor();
    await phone.close();
  } finally {
    await page.close();
    await engine.close();
  }
});
