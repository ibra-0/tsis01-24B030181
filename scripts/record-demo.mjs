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
        background: '#171b3d', color: '#fff', padding: '12px 20px',
        fontSize: '16px', fontWeight: '650', border: '1px solid #bbc5ff',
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
  const response = await page.goto(origin);
  if (response?.status() !== 200) throw new Error(`Preview returned ${response?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  await label('TSIS #01 portfolio in local preview', 4900);

  await scrollTo('#project-title');
  await label('The featured case and three selected projects', 5000);
  await page.locator('.featured a').click();
  await label('The English case study', 4700);
  await scrollTo('#approach-title');
  await label('Five targeted optimizations', 5200);
  await scrollTo('#result-title');
  await label('Team-reported Kaggle Tesla T4 benchmark', 7300);
  await scrollTo('#source-title');
  await label('Public code, demo, and archived results', 5000);

  await page.locator('.language[hreflang="ru"]').click();
  await label('The same case study in Russian', 4600);
  await page.locator('.language[hreflang="kk"]').click();
  await label('The same case study in Kazakh', 4600);
  await page.locator('.case-back').click();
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
