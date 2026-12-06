import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const modulePaths = process.env.REPORT_MODULES ? [process.env.REPORT_MODULES] : undefined;
const MarkdownIt = require(require.resolve('markdown-it', { paths: modulePaths }));
const mermaidBundle = require.resolve('mermaid/dist/mermaid.min.js', { paths: modulePaths });
const md = new MarkdownIt({ typographer: false });
const repo = 'https://github.com/ibra-0/tsis01-24B030181';
const site = 'https://ibrakhim-razyyev.freedev.app/';
const esc = (value) => md.utils.escapeHtml(String(value ?? ''));

async function png(file) {
  const type = extname(file) === '.webp' ? 'image/webp' : 'image/png';
  return `data:${type};base64,${(await readFile(join(root, file))).toString('base64')}`;
}

function repoLink(path) {
  const target = path.endsWith('/') ? 'tree' : 'blob';
  return `${repo}/${target}/main/${path.split('/').map(encodeURIComponent).join('/')}`;
}

async function markdown(file, { stripMetadata = false } = {}) {
  let content = await readFile(join(root, file), 'utf8');
  let metadata = '';
  if (stripMetadata) {
    content = content.replace(/^---\n([\s\S]*?)\n---\n/, (_, block) => {
      metadata = `<p class="metadata">${block.split('\n').map(esc).join(' &nbsp;·&nbsp; ')}</p>`;
      return '';
    });
  }
  const tokens = md.parse(content, {});
  for (const token of tokens) {
    for (const child of token.children ?? []) {
      if (child.type === 'image') {
        const asset = child.attrGet('src');
        if (asset && !asset.includes('://')) {
          const path = relative(root, resolve(root, dirname(file), asset));
          child.attrSet('src', await png(path));
        }
      } else if (child.type === 'link_open') {
        const dest = child.attrGet('href');
        if (dest && !/^(https?:|#)/.test(dest)) {
          const path = relative(root, resolve(root, dirname(file), dest.split('#')[0]));
          const fragment = dest.includes('#') ? `#${dest.split('#').at(-1)}` : '';
          child.attrSet('href', `${repoLink(path + (dest.endsWith('/') ? '/' : ''))}${fragment}`);
        }
      }
    }
  }
  return metadata + md.renderer.render(tokens, md.options, {});
}

function csv(file) {
  return JSON.parse(execFileSync('python3', [
    '-c',
    'import csv,json,sys; print(json.dumps(list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))))',
    join(root, file),
  ], { encoding: 'utf8' }));
}

function table(rows, widths) {
  const fields = Object.keys(rows[0]);
  return `<table class="register"><colgroup>${widths.map((width) => `<col style="width:${width}%">`).join('')}</colgroup>
    <thead><tr>${fields.map((field) => `<th>${esc(field)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${fields.map((field) => {
      const value = row[field];
      return field === 'evidence' && value
        ? `<td><a href="${repoLink(value)}">${esc(value.split('/').at(-1))}</a></td>`
        : `<td>${esc(value)}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`;
}

const css = `
  body{font:10.75pt/1.43 Arial,sans-serif;color:#261e29;margin:0}
  h1,h2,h3{line-height:1.15;color:#332440;break-after:avoid}
  h1{font-size:25pt;margin:0 0 14pt} h2{font-size:16pt;margin:15pt 0 7pt} h3{font-size:12pt;margin:12pt 0 5pt}
  p,ul{margin:0 0 8pt;orphans:2;widows:2} a{color:#52396c;overflow-wrap:anywhere}
  table{width:100%;border-collapse:collapse;margin:10pt 0 14pt;font-size:9pt;line-height:1.32}
  th,td{border-bottom:1px solid #d8cddd;text-align:left;vertical-align:top;padding:5px;overflow-wrap:anywhere}
  th{background:#eae1ee;font-weight:bold} tr{break-inside:avoid} thead{display:table-header-group}
  .register{table-layout:fixed;font-size:8pt}.register th,.register td{padding:2px 4px}
  .chapter{break-before:page}.cover{border-top:13pt solid #483259;padding:24pt 10pt 10pt}
  .compact-chapter{font-size:10pt;line-height:1.37}.compact-chapter pre{font-size:8pt;line-height:1.32}
  .review-chapter table{table-layout:fixed;font-size:8.2pt}.review-chapter th:nth-child(1){width:6%}.review-chapter th:nth-child(2){width:24%}.review-chapter th:nth-child(3){width:12%}.review-chapter th:nth-child(4){width:35%}.review-chapter th:nth-child(5){width:23%}
  .cover h1{font-size:39pt;margin-top:36pt}.cover .eyebrow{font-weight:bold;color:#5c4072;letter-spacing:1pt}
  .cover p{font-size:13pt}.cover img{max-height:310pt}
  img{display:block;max-width:100%;max-height:390pt;object-fit:contain;break-inside:avoid}
  figure{margin:15pt 0;break-inside:avoid} figcaption{color:#514658;font-size:9pt;margin-top:5pt}
  .evidence{display:grid;grid-template-columns:7fr 3fr;align-items:start;gap:12pt;margin:14pt 0}
  .evidence figure{margin:0 0 14pt}.evidence img{max-height:310pt}
  .diagram{max-width:100%;text-align:center}.diagram svg{max-width:100%;max-height:285pt}
  .mermaid{white-space:pre-wrap}.metadata{font-size:9pt;color:#514658}
  pre{font:8.4pt/1.37 Menlo,"DejaVu Sans Mono",monospace;background:#f5f0f6;padding:7pt 9pt;
    white-space:pre-wrap;overflow-wrap:anywhere;margin:4pt 0 10pt}
  code{font-family:Menlo,"DejaVu Sans Mono",monospace;overflow-wrap:anywhere}
`;

function cover(title, details) {
  return `<header class="cover"><p class="eyebrow">KBTU · SOFTWARE ENGINEERING</p><h1>${title}</h1>
    <p>TSIS #01 · Ibrakhim Razyyev</p><p>6 December 2026</p>${details}</header>`;
}

async function figure(file, caption) {
  return `<figure><img src="${await png(file)}" alt="${esc(caption)}"><figcaption>${esc(caption)}</figcaption></figure>`;
}

async function print(browser, title, body, file) {
  const page = await browser.newPage({ viewport: { width: 740, height: 1000 } });
  try {
    await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
      <style>${css}</style></head><body>${body}</body></html>`);
    if (await page.locator('.mermaid').count()) {
      await page.addScriptTag({ path: mermaidBundle });
      await page.evaluate(async () => {
        window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral' });
        await window.mermaid.run({ querySelector: '.mermaid' });
      });
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
    await page.pdf({
      path: join(root, 'submission', file),
      format: 'A4',
      margin: { top: '16mm', right: '16mm', bottom: '17mm', left: '16mm' },
      printBackground: true,
      tagged: true,
      outline: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="font:9px Arial;width:100%;padding:0 16mm;color:#5b5062">TSIS #01 · Ibrakhim Razyyev<span style="float:right" class="pageNumber"></span></div>',
    });
  } finally {
    await page.close();
  }
}

const browserPath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath = process.env.CHROME_BIN || (existsSync(browserPath) ? browserPath : undefined);
const browser = await chromium.launch({ executablePath });
try {
  const chapters = (await readdir(join(root, 'docs'))).filter((name) => /^0[1-8]_.*\.md$/.test(name)).sort();
  const diagrams = await Promise.all((await readdir(join(root, 'docs/diagrams'))).sort().map(async (file) => {
    const text = await readFile(join(root, 'docs/diagrams', file), 'utf8');
    return `<figure><div class="diagram"><div class="mermaid">${esc(text)}</div></div>
      <figcaption><a href="${repoLink(`docs/diagrams/${file}`)}">${esc(file)}</a></figcaption></figure>`;
  }));
  const [erpEvidence, mobileEvidence, gravityEvidence] = await Promise.all([
    figure('docs/evidence/redesign-live-erp.png', 'ERP RAG Assistant in the released Russian gallery'),
    figure('docs/evidence/portrait-composition-mobile.png', 'Local Russian cover in WebKit at 375 CSS pixels'),
    figure('docs/evidence/portrait-composition-gravity.png', 'Gravity Collapse in the local desktop browser run'),
  ]);
  const report = [
    cover('Software Engineering<br>Portfolio Report', `<p><a href="${site}">Published portfolio</a> · <a href="${repo}">GitHub source</a></p>${await figure('docs/evidence/portrait-composition-desktop.png', 'Local HUMAN / SYSTEM cover in Chromium')}`),
    ...(await Promise.all(chapters.map(async (file) => {
      const designDiagrams = file.startsWith('03_') ? diagrams.join('') : '';
      const visualEvidence = file.startsWith('06_')
        ? `<section class="chapter"><h2>Verification screenshots</h2><div class="evidence"><div>${erpEvidence}${gravityEvidence}</div>${mobileEvidence}</div></section>`
        : '';
      const chapterClass = file.startsWith('07_') ? ' compact-chapter' : file.startsWith('05_') ? ' review-chapter' : '';
      return `<section class="chapter${chapterClass}">${await markdown(`docs/${file}`)}${designDiagrams}${visualEvidence}</section>`;
    }))),
    `<section class="chapter"><h1>Requirements register</h1>${table(csv('docs/requirements.csv'), [9, 8, 9, 51, 12, 11])}</section>`,
    `<section class="chapter"><h1>Executed tests</h1>${table(csv('docs/tests.csv'), [7, 7, 10, 15, 12, 18, 6, 9, 9, 7])}</section>`,
    `<section class="chapter">${await markdown('LICENSES.md')}</section>`,
  ].join('');
  await print(browser, 'TSIS #01 Software Engineering Portfolio Report', report, '01_Report.pdf');

  const sources = (await readdir(join(root, 'ai'))).filter((name) => /^exchange-\d+\.md$/.test(name)).sort();
  const ai = [
    cover('AI Workflow<br>and Evidence', '<p>OpenAI Codex Desktop and ImageGen</p><p>The records cover planning, implementation, debugging, refactoring, testing, and the HUMAN / SYSTEM redesign.</p>'),
    ...(await Promise.all(sources.map(async (file) => `<section class="chapter${file === 'exchange-10.md' ? ' compact-chapter' : ''}"><h1>Exchange ${esc(file.slice(9, 11))}</h1>${await markdown(`ai/${file}`, { stripMetadata: true })}</section>`))),
    `<section class="chapter review-chapter">${await markdown('docs/05_ai_review.md')}</section>`,
  ].join('');
  await print(browser, 'TSIS #01 AI Workflow and Evidence', ai, '03_AI_Evidence.pdf');
  console.log('Generated 01_Report.pdf and 03_AI_Evidence.pdf from the working sources.');
} finally {
  await browser.close();
}
