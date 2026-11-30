import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { chromium } from 'playwright';

const [origin = 'http://127.0.0.1:4173/', destination = 'deliverables/demo.webm'] = process.argv.slice(2);
const output = resolve(destination);
await mkdir(dirname(output), { recursive: true });

const viewport = { width: 1280, height: 800 };
const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_BIN || (existsSync(macChrome) ? macChrome : undefined);
const browser = await chromium.launch({ executablePath });
const context = await browser.newContext({ viewport, recordVideo: { dir: dirname(output), size: viewport } });
const page = await context.newPage();
const video = page.video();

async function label(text, milliseconds) {
  await page.evaluate((caption) => {
    let node = document.getElementById('demo-caption');
    if (!node) {
      node = document.createElement('div');
      node.id = 'demo-caption';
      Object.assign(node.style, {
        position: 'fixed', right: '28px', bottom: '24px', zIndex: 8,
        background: '#241b2b', color: '#fffcf7', padding: '12px 20px',
        fontSize: '16px', fontWeight: '650', border: '1px solid #d6c5de',
        borderRadius: '5px', pointerEvents: 'none',
      });
      document.body.append(node);
    }
    node.textContent = caption;
  }, text);
  await page.waitForTimeout(milliseconds);
}

async function scrollTo(selector) {
  await page.locator(selector).evaluate((element) => element.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  await page.waitForTimeout(800);
}

try {
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-section="intro"] h1').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.hero-art').hover({ position: { x: 115, y: 110 } });
  await label('TSIS #01 one-page portfolio', 4000);
  await page.locator('label[for="bench-before"]').click();
  await label('Team benchmark in the baseline configuration', 3900);
  await page.locator('label[for="bench-after"]').click();
  await label('Same archived workload with Triton optimizations', 4400);

  await scrollTo('#project-title');
  await label('ERP RAG Assistant and the other project titles link to GitHub', 4800);
  await scrollTo('#case-title');
  await label('The case study on the same page', 4300);
  await scrollTo('#approach-title');
  await label('Five targeted optimizations', 5200);
  await page.locator('.case-nav a[href="#results"]').click();
  await label('Team-reported Kaggle Tesla T4 benchmark', 7300);
  await scrollTo('#source-title');
  await label('Public code, demo, and archived results', 5000);

  await page.locator('.language[hreflang="ru"]').click();
  await label('The same benchmark section in Russian', 4000);
  await page.locator('.language[hreflang="kk"]').click();
  await label('The same benchmark section in Kazakh', 4000);
  await scrollTo('#about-title');
  await label('Education, selected coursework, and future plans', 4100);
  await scrollTo('#achievement-title');
  await label('Informatics, jiu-jitsu, and judo achievements', 4700);
  await scrollTo('#contact-title');
  await label('Approved contact links', 3400);
  await context.close();
  await video.saveAs(output);
  await video.delete();
} finally {
  await browser.close();
}
console.log(`Saved browser walkthrough to ${output}`);
