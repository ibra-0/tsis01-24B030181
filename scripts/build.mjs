import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import en from '../website/content/en.mjs';
import ru from '../website/content/ru.mjs';
import kk from '../website/content/kk.mjs';
import { benchmark, links, projectVisuals, stack } from '../website/content/sources.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'src');
const [stylesheet, siteScript] = await Promise.all(['site.css', 'site.js'].map((file) => readFile(join(output, 'assets', file))));
const assetRevision = createHash('sha256').update(stylesheet).update(siteScript).digest('hex').slice(0, 12);
const locales = { en, ru, kk };
const languageNames = { en: 'English', ru: 'Русский', kk: 'Қазақша' };
const caseRoute = 'projects/soup-kernel';

const escape = (value) => String(value).replace(/[&<>"']/g, (symbol) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[symbol]);

const pagePath = (language, isCase = false) => posix.join(
  language === 'en' ? '' : language,
  isCase ? caseRoute : '',
  'index.html',
);

const number = (text, value, digits = 0) => new Intl.NumberFormat(text.locale, {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
}).format(value);

const speedup = (text) => `${number(text, benchmark.time.before / benchmark.time.after, 2)}×`;
const memorySaved = (text) => `${number(text, 100 * (1 - benchmark.memory.after / benchmark.memory.before), 1)}%`;
const qualityDelta = (text) => `+${number(text, 100 * (benchmark.loss.after / benchmark.loss.before - 1), 3)}%`;

function link(href, label, className = '', attributes = '') {
  return `<a href="${escape(href)}"${className ? ` class="${className}"` : ''}${attributes}>${escape(label)}</a>`;
}

function navLinks(labels) {
  return Object.entries(labels).map(([section, label]) => link(`#${section}`, label)).join('');
}

function tags(items) {
  return `<ul class="tags" role="list">${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
}

function chapter(index, id, label, tag = 'h2') {
  return `<div class="chapter-heading"><span aria-hidden="true">${index}</span><${tag} id="${id}">${escape(label)}</${tag}></div>`;
}

function header(text, language, relative) {
  const home = relative(pagePath(language));
  const chooser = Object.entries(languageNames).map(([code, fullName]) => link(
    relative(pagePath(code)),
    code.toUpperCase(),
    'language',
    ` lang="${code}" hreflang="${code}" data-testid="lang-${code}" aria-label="${escape(`${code.toUpperCase()} ${fullName}`)}"${code === language ? ' aria-current="page"' : ''}`,
  )).join('');

  return `<a class="skip" href="#main">${escape(text.skip)}</a>
  <header class="header">
    <div class="shell header-inner">
      <a class="wordmark" href="${home}" aria-label="${escape(`${text.name}, ${text.homeLabel}`)}"><span class="mark" aria-hidden="true"></span><span>${escape(text.name)}</span></a>
      <nav class="primary-nav" aria-label="${escape(text.navLabel)}">${navLinks(text.nav)}</nav>
      <nav class="languages" aria-label="${escape(text.languageLabel)}">${chooser}</nav>
    </div>
    <div class="scroll-progress" aria-hidden="true"><span></span></div>
  </header>`;
}

function footer(text, home) {
  return `<footer class="footer"><div class="shell footer-inner">
    <a class="wordmark" href="${home}"><span class="mark" aria-hidden="true"></span><span>${escape(text.name)}</span></a>
    <div class="footer-links">${Object.keys(text.contactLabels).map((name) => link(links[name], name)).join('')}</div>
  </div></footer>`;
}

function chart(text, metricKey) {
  const metric = benchmark[metricKey];
  const format = (value) => `${number(text, value, metric.digits)} ${metric.unit}`;
  const axis = `${number(text, metric.max)} ${metric.unit}`;
  const series = ['before', 'after'].map((side) => {
    const share = (100 * metric[side] / metric.max).toFixed(5);
    return `<div class="graph-series ${side}">
      <dt>${escape(text[side])}</dt><dd><span class="graph-number">${escape(format(metric[side]))}</span><span class="graph-bar" aria-hidden="true" style="--share:${share}%"></span></dd>
    </div>`;
  }).join('');
  const delta = metricKey === 'time' ? `${speedup(text)} ${text.speedup}` : `${memorySaved(text)} ${text.memorySaved}`;

  return `<figure class="graph graph-horizontal" data-metric="${metricKey}">
    <figcaption class="graph-caption">${escape(text[metricKey])}</figcaption>
    <div class="graph-content">
      <div class="graph-axis" aria-hidden="true"><span>${escape(axis)}</span><span>0</span></div>
      <dl class="graph-series-list">${series}</dl>
    </div>
    <p class="graph-delta">${escape(delta)}</p>
  </figure>`;
}

function benchmarkPreview(text, assets) {
  const metrics = [[benchmark.time, text.benchTime], [benchmark.memory, text.benchMemory]];
  const readings = ['before', 'after'].map((side) => `<dl class="bench-values ${side}" data-bench-state="${side}">
    ${metrics.map(([metric, label]) => `<div><dt>${escape(label)}</dt><dd>${escape(`${number(text, metric[side], metric.digits)} ${metric.unit}`)}</dd></div>`).join('')}
  </dl>`).join('');
  const tracks = metrics.map(([{ before, after, max }]) => (
    `<span class="bench-meter" style="--before:${(before / max).toFixed(5)};--after:${(after / max).toFixed(5)}"></span>`
  )).join('');

  return `<div class="benchmark-preview" data-benchmark>
    <div class="benchmark-art" data-parallax>
      <img src="${assets}/optical-loop.webp" width="1216" height="912" alt="${escape(text.benchArtAlt)}" loading="lazy" decoding="async">
      <span class="art-sweep" aria-hidden="true"></span>
    </div>
    <fieldset class="bench-panel">
      <legend class="sr-only">${escape(text.benchMode)}</legend>
      <input type="radio" class="sr-only" id="bench-before" name="benchmark" value="before">
      <input type="radio" class="sr-only" id="bench-after" name="benchmark" value="after" checked>
      <div class="bench-head">
        <p class="bench-event">${escape(text.event)}</p>
        <div class="bench-options"><label for="bench-before">${escape(text.before)}</label><label for="bench-after">Triton</label></div>
      </div>
      <div class="bench-readings">${readings}<div class="bench-tracks" aria-hidden="true">${tracks}</div></div>
      <p class="bench-source">${escape(text.benchSource)}</p>
      <p class="sr-only" role="status" data-benchmark-status></p>
    </fieldset>
  </div>`;
}

function projectArtwork(project, assets) {
  const visual = projectVisuals[project.id];
  return `<span class="project-visual ${project.id}"><img src="${assets}/${visual.file}" width="${visual.width}" height="${visual.height}" alt="${escape(project.imageAlt)}" loading="lazy" decoding="async"></span>`;
}

function projectCard(project, text, assets, index) {
  const info = `<div class="project-info">
    <p class="meta project-index"><span aria-hidden="true">${index}</span>${escape(project.type)}</p>
    <h3 class="project-title">${link(links[project.id], project.title)}</h3>
    <p class="project-description">${escape(project.description)}</p>
    ${tags(project.tags)}
  </div>`;
  const artwork = projectArtwork(project, assets);
  if (project.id !== 'erp') return `<article class="project" data-reveal>${artwork}${info}</article>`;

  return `<article class="project project-erp" data-reveal>
    ${info}
    <a class="project-preview" href="${assets}/erp-preview-desktop.webp" data-erp-preview aria-label="${escape(text.erpPreview.open)}">
      ${artwork}
      <span class="preview-caption"><span>${escape(text.erpPreview.open)}</span><span class="expand-icon" aria-hidden="true"></span></span>
    </a>
  </article>`;
}

function erpPreview(text, assets) {
  const { label, close, alt } = text.erpPreview;
  return `<dialog class="erp-preview" aria-labelledby="erp-preview-title">
    <div class="preview-window">
      <div class="preview-header">
        <h2 id="erp-preview-title">${escape(label)}</h2>
        <button type="button" data-close-preview aria-label="${escape(close)}" autofocus><span aria-hidden="true">×</span></button>
      </div>
      <picture>
        <source media="(max-width: 42rem)" srcset="${assets}/erp-preview-mobile.webp" width="390" height="844">
        <img src="${assets}/erp-preview-desktop.webp" width="1280" height="720" alt="${escape(alt)}" loading="lazy" decoding="async">
      </picture>
    </div>
  </dialog>`;
}

function learningSection(id, heading, entries) {
  return `<section data-section="${id}" aria-labelledby="${id}-title" class="learning-section">
    <h3 id="${id}-title">${escape(heading)}</h3>
    <dl class="learning-list">${entries.map(([name, description]) => `<div><dt>${escape(name)}</dt><dd>${escape(description)}</dd></div>`).join('')}</dl>
  </section>`;
}

function hero(text, assets) {
  const fragments = [
    ['image', 'Decentrathon', 'optical-loop.webp'],
    ['type', 'JUDO'],
    ['image', 'ERP', projectVisuals.erp.file],
    ['type', 'SYSTEMS'],
    ['image', 'IMDb', projectVisuals.imdb.file],
    ['image', 'DriveRent', projectVisuals.rental.file],
    ['type', 'AI'],
    ['type', 'DISCIPLINE'],
    ['type', 'ENGINEERING'],
  ];
  const paths = ['projects', 'soup-kernel', 'achievements'];

  return `<section class="intro" data-section="intro" aria-labelledby="hero-title">
    <div class="shell hero" data-intro="static">
      <div class="cover-line"><p><span class="cover-signal" aria-hidden="true"></span>HUMAN / SYSTEM</p><span>${escape(text.coverLabel)}</span></div>
      <h1 id="hero-title">${escape(text.name)}</h1>
      <div class="hero-copy">
        <p class="hero-discipline" lang="en">BUILT WITH<br> DISCIPLINE.</p>
        <p class="hero-intro">${escape(text.subtitle)}</p>
        <div class="actions">${link('#soup-kernel', text.readCase, 'button primary')}${link('#projects', text.nav.projects, 'button outline')}</div>
      </div>
      <div class="hero-portrait" data-portrait>
        <span class="portrait-index" aria-hidden="true">IR</span>
        <div class="portrait-lock" data-portrait-lock>
          <div class="portrait-frame">
            <img src="${assets}/ibrakhim-portrait.webp" width="1040" height="1040" alt="${escape(text.portraitAlt)}" fetchpriority="high">
            <span class="portrait-color" style="background-image:url('${assets}/ibrakhim-portrait.webp')" aria-hidden="true"></span>
          </div>
        </div>
        <div class="intro-fragments" data-intro-fragments aria-hidden="true" inert></div>
        <template data-intro-template>${fragments.map(([kind, label, file]) => `<span class="intro-fragment fragment-${kind}"${file ? ` style="background-image:url('${assets}/${file}');"` : ''}><span>${label}</span></span>`).join('')}</template>
        <button class="intro-skip" type="button" data-intro-skip hidden>${escape(text.skipIntro)}</button>
        <div class="portrait-controls">
          <button class="portrait-control color-control" type="button" data-color-control aria-pressed="false" hidden><span class="color-icon" aria-hidden="true"></span>${escape(text.portraitColor)}</button>
          <button class="portrait-control replay-control" type="button" data-replay data-motion-label="${escape(text.replayUnavailable)}" hidden><span aria-hidden="true">↻</span>${escape(text.replayIntro)}</button>
        </div>
      </div>
      <nav class="cover-index" aria-label="${escape(text.coverIndexLabel)}">
        ${text.coverIndex.map((label, index) => `<a href="#${paths[index]}"><span aria-hidden="true">0${index + 1}</span>${escape(label)}</a>`).join('')}
      </nav>
    </div>
  </section>`;
}

function home(text, assets) {
  return `<main id="main" tabindex="-1">
    ${hero(text, assets)}

    <section class="shell section" id="projects" data-section="projects" aria-labelledby="project-title">
      ${chapter('01', 'project-title', text.projectsTitle)}
      <article class="featured">
        <div class="featured-copy">
          <p class="meta accent project-index"><span aria-hidden="true">01</span>${escape(text.featured)}</p>
          <h3 class="project-title">${link(links.code, text.caseTitle)}</h3>
          <p>${escape(text.featureDesc)}</p>
        </div>
        ${benchmarkPreview(text, assets)}
      </article>
      <div class="project-list">${text.projects.map((project, index) => projectCard(project, text, assets, `0${index + 2}`)).join('')}</div>
    </section>

    ${caseStudy(text)}

    <section class="section profile" id="about" aria-labelledby="about-title">
      <div class="shell split">
        <div class="profile-copy">${chapter('02', 'about-title', text.aboutTitle)}<p>${escape(text.aboutBody)}</p></div>
        <div class="learning" data-reveal>
          ${learningSection('education', text.educationTitle, text.education)}
          ${learningSection('subjects', text.subjectsTitle, text.subjects)}
          <section class="learning-section" data-section="plans" aria-labelledby="plans-title"><h3 id="plans-title">${escape(text.plansTitle)}</h3><p>${escape(text.plans)}</p></section>
        </div>
      </div>
    </section>

    <section class="shell section" id="achievements" data-section="activities" aria-labelledby="achievement-title">
      ${chapter('03', 'achievement-title', text.achievementsTitle)}
      <p class="section-intro">${escape(text.activities)}</p>
      <div class="awards">${text.awards.map((award, index) => `<article class="award" data-reveal>
        <p class="meta project-index"><span aria-hidden="true">0${index + 1}</span>${escape(award.label)}</p>
        <h3>${escape(award.result)}</h3>
        <p class="award-title">${escape(award.title)}</p>
        ${award.detail ? `<p class="award-detail">${escape(award.detail)}</p>` : ''}
        ${award.date ? `<time class="meta" datetime="2023-02-21">${escape(award.date)}</time>` : ''}
      </article>`).join('')}</div>
    </section>

    <section class="section contact" id="contact" data-section="contact" aria-labelledby="contact-title">
      <div class="shell split"><div>${chapter('04', 'contact-title', text.contactTitle)}<p>${escape(text.contactBody)}</p></div>
      <div class="contact-links">${Object.entries(text.contactLabels).map(([name, description]) => `<a href="${escape(links[name])}"><strong>${escape(name)}</strong><span>${escape(description)}</span><span class="contact-arrow" aria-hidden="true"></span></a>`).join('')}</div></div>
      <section class="shell privacy" data-section="privacy" aria-labelledby="privacy-title"><h3 id="privacy-title">${escape(text.privacyTitle)}</h3><p>${escape(text.privacy)}</p></section>
      <div class="shell contact-top">${link('#main', text.backToTop, 'text-link')}</div>
    </section>
  </main>`;
}

function caseStudy(text) {
  const qualityValues = `${number(text, benchmark.loss.before, benchmark.loss.digits)} / ${number(text, benchmark.loss.after, benchmark.loss.digits)}`;
  const validations = [
    [qualityDelta(text), text.quality, `${qualityValues}. ${text.qualityDetail}`],
    [`${benchmark.checksPassed}/${benchmark.checksTotal}`, text.validation, text.validationDetail],
    [number(text, benchmark.regressionsPassed), text.regressions, text.regressionsDetail],
    [`${number(text, benchmark.kernelShare, 1)}%`, text.kernels, text.kernelsDetail],
  ];
  const sources = [
    [links.code, text.code],
    [links.demo, text.demo],
    [links.results, text.archive],
    [links.checks, text.archivedChecks],
    [links.event, text.eventSource],
  ];

  return `<section class="case-study" id="soup-kernel" aria-labelledby="case-title">
    <div class="case-hero">
      <div class="shell case-cover">
        <div>
          <p class="identity">${escape(`${text.event} / ${text.track}`)}</p>
          <h2 id="case-title">${escape(text.caseTitle)}</h2>
          <p class="case-intro">${escape(text.caseLead)}</p>
          <div class="actions">${link(links.demo, text.demo, 'button primary')}</div>
        </div>
        <dl class="case-speed" data-reveal>
          <div><dt>${escape(text.speedup)}</dt><dd>${escape(speedup(text))}</dd></div>
          <div><dt>${escape(text.memorySaved)}</dt><dd>${escape(memorySaved(text))}</dd></div>
          <div><dt>${escape(text.validation)}</dt><dd>${benchmark.checksPassed}/${benchmark.checksTotal}</dd></div>
        </dl>
      </div>
    </div>
    <nav class="case-nav" aria-label="${escape(text.caseNav)}">
      <div class="shell case-nav-links">${navLinks(text.caseSections)}<span class="case-nav-indicator" aria-hidden="true"></span></div>
    </nav>

    <section class="shell section case-challenge split" id="challenge" aria-labelledby="challenge-title">
      <h3 class="section-title" id="challenge-title">${escape(text.challenge)}</h3>
      <div><p>${escape(text.challengeBody)}</p><h4>${escape(text.stack)}</h4>${tags(stack)}</div>
    </section>

    <section class="section approach" id="approach" aria-labelledby="approach-title">
      <div class="shell split">
        <div><h3 class="section-title" id="approach-title">${escape(text.approach)}</h3><p>${escape(text.profiling)}</p></div>
        <dl class="patches">${text.work.map(([title, description]) => `<div><dt>${escape(title)}</dt><dd>${escape(description)}</dd></div>`).join('')}</dl>
      </div>
    </section>

    <section class="section case-results" id="results" aria-labelledby="result-title">
      <div class="shell">
        <h3 class="section-title" id="result-title">${escape(text.results)}</h3>
        <p class="section-intro">${escape(text.chartNote)}</p>
        <div class="graphs" data-reveal>${chart(text, 'time')}${chart(text, 'memory')}</div>
        <dl class="validation">${validations.map(([value, label, details]) => `<div>
          <dt>${escape(label)}</dt><dd><strong>${escape(value)}</strong><span>${escape(details)}</span></dd>
        </div>`).join('')}</dl>
        <p class="provenance">${escape(text.sourceNote)}</p>
      </div>
    </section>

    <section class="section profile" id="team" aria-labelledby="team-title">
      <div class="shell split">
        <div><h3 class="section-title" id="team-title">${escape(text.team)}</h3><p>${escape(text.teamLead)}</p>${tags(text.members)}</div>
        <div><h4>${escape(text.lessons)}</h4><p>${escape(text.lessonsBody)}</p></div>
      </div>
    </section>

    <section class="shell section split" aria-labelledby="source-title">
      <h3 class="section-title" id="source-title">${escape(text.evidence)}</h3>
      <ul class="sources" role="list">${sources.map(([url, name]) => `<li>${link(url, name, 'text-link')}</li>`).join('')}</ul>
    </section>
  </section>`;
}

function render(language) {
  const text = locales[language];
  const current = pagePath(language);
  const relative = (path) => posix.relative(posix.dirname(current), path);
  const homeHref = relative(current);
  const title = `${text.name} | ${text.siteTitle}`;
  const assets = relative('assets');

  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(text.siteDescription)}">
  <meta name="theme-color" content="#f5f2e9">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(text.siteDescription)}">
  <meta property="og:type" content="website">
  <title>${escape(title)}</title>
  <link rel="icon" href="${assets}/icon.png" type="image/png">
  <link rel="icon" href="${assets}/ir.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${assets}/site.css?v=${assetRevision}">
  <script src="${assets}/site.js?v=${assetRevision}" defer></script>
</head>
<body>
  ${header(text, language, relative)}
  ${home(text, assets)}
  ${footer(text, homeHref)}
  ${erpPreview(text, assets)}
</body>
</html>
`;
}

function redirectCase(language) {
  const text = locales[language];
  const target = `${posix.relative(posix.dirname(pagePath(language, true)), pagePath(language))}#soup-kernel`;
  return `<!doctype html>
<html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(text.caseTitle)}</title><meta http-equiv="refresh" content="0; url=${escape(target)}"></head>
<body><main><a href="${escape(target)}">${escape(text.caseTitle)}</a></main></body></html>
`;
}

for (const language of Object.keys(locales)) {
  for (const isCase of [false, true]) {
    const target = join(output, pagePath(language, isCase));
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, isCase ? redirectCase(language) : render(language));
  }
}
await cp(output, join(root, 'dist'), { recursive: true });
console.log('Built 3 localized one-page sites and 3 legacy case redirects in src/ and dist/');
