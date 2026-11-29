import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import en from '../src/content/en.mjs';
import ru from '../src/content/ru.mjs';
import kk from '../src/content/kk.mjs';
import { benchmark, links, stack } from '../src/content/sources.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'dist');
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

function navLinks(labels, prefix = '') {
  return Object.entries(labels).map(([section, label]) => link(`${prefix}#${section}`, label)).join('');
}

function tags(items) {
  return `<ul class="tags" role="list">${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
}

function header(text, language, isCase, relative) {
  const home = relative(pagePath(language));
  const chooser = Object.entries(languageNames).map(([code, fullName]) => link(
    relative(pagePath(code, isCase)),
    code.toUpperCase(),
    'language',
    ` lang="${code}" hreflang="${code}" aria-label="${escape(`${code.toUpperCase()} ${fullName}`)}"${code === language ? ' aria-current="page"' : ''}`,
  )).join('');

  return `<a class="skip" href="#main">${escape(text.skip)}</a>
  <header class="header">
    <div class="shell header-inner">
      <a class="wordmark" href="${home}" aria-label="${escape(`${text.name}, ${text.homeLabel}`)}"><span class="mark" aria-hidden="true"></span><span>${escape(text.name)}</span></a>
      <nav class="primary-nav" aria-label="${escape(text.navLabel)}">${navLinks(text.nav, isCase ? home : '')}</nav>
      <nav class="languages" aria-label="${escape(text.languageLabel)}">${chooser}</nav>
    </div>
  </header>`;
}

function footer(text, home) {
  return `<footer class="footer"><div class="shell footer-inner">
    <a class="wordmark" href="${home}"><span class="mark" aria-hidden="true"></span><span>${escape(text.name)}</span></a>
    <div class="footer-links">${Object.keys(text.contactLabels).map((name) => link(links[name], name)).join('')}</div>
  </div></footer>`;
}

function chart(text, metricKey, vertical = false) {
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

  return `<figure class="graph ${vertical ? 'graph-vertical' : 'graph-horizontal'}" data-metric="${metricKey}">
    <figcaption class="graph-caption">${escape(text[metricKey])}</figcaption>
    <div class="graph-content">
      <div class="graph-axis" aria-hidden="true"><span>${escape(axis)}</span><span>0</span></div>
      <dl class="graph-series-list">${series}</dl>
    </div>
    ${vertical ? '' : `<p class="graph-delta">${escape(delta)}</p>`}
  </figure>`;
}

function home(text, caseHref) {
  return `<main id="main" tabindex="-1">
    <section class="signal-stage" aria-labelledby="hero-title">
      <div class="shell hero">
        <div class="hero-copy">
          <p class="identity">${escape(text.name)}</p>
          <h1 id="hero-title">${escape(text.headline)}</h1>
          <p class="hero-intro">${escape(text.subtitle)}</p>
          <div class="actions">${link(caseHref, text.readCase, 'button primary')}${link('#about', text.aboutLink, 'button outline')}</div>
        </div>
        <div class="hero-data">
          <p class="hero-event">${escape(text.event)}</p>
          <p class="hero-track">${escape(text.track)}</p>
          ${chart(text, 'time', true)}
          <div class="hero-stat"><strong>${escape(speedup(text))}</strong><span>${escape(text.speedup)}</span></div>
          <p class="hero-source">${escape(text.heroSource)}</p>
        </div>
      </div>
    </section>

    <section class="shell section" id="projects" aria-labelledby="project-title">
      <h2 id="project-title">${escape(text.projectsTitle)}</h2>
      <article class="featured">
        <div>
          <p class="meta accent">${escape(text.featured)}</p>
          <h3>${escape(text.caseTitle)}</h3>
          <p>${escape(text.featureDesc)}</p>
          ${link(caseHref, text.readCase, 'text-link')}
        </div>
        <div class="featured-result"><strong>${escape(memorySaved(text))}</strong><span>${escape(text.memorySaved)}</span></div>
      </article>
      <div class="project-list">${text.projects.map((project) => `<article class="project">
        <div><p class="meta">${escape(project.type)}</p><h3>${escape(project.title)}</h3></div>
        <p class="project-description">${escape(project.description)}</p>
        <div class="project-links">${tags(project.tags)}${link(links[project.id], text.downloadCode, 'text-link', ` aria-label="${escape(`${text.downloadCode}, ${project.title}`)}"`)}</div>
      </article>`).join('')}</div>
    </section>

    <section class="section profile" id="about" aria-labelledby="about-title">
      <div class="shell split"><h2 id="about-title">${escape(text.aboutTitle)}</h2>
      <div class="profile-copy"><p>${escape(text.aboutBody)}</p><p>${escape(text.interests)}</p></div></div>
    </section>

    <section class="shell section" id="achievements" aria-labelledby="achievement-title">
      <h2 id="achievement-title">${escape(text.achievementsTitle)}</h2>
      <div class="awards">${text.awards.map((award) => `<article class="award">
        <p class="meta">${escape(award.label)}</p>
        <h3>${escape(award.result)}</h3>
        <p class="award-title">${escape(award.title)}</p>
        ${award.detail ? `<p class="award-detail">${escape(award.detail)}</p>` : ''}
        ${award.date ? `<time class="meta" datetime="2023-02-21">${escape(award.date)}</time>` : ''}
      </article>`).join('')}</div>
    </section>

    <section class="section contact" id="contact" aria-labelledby="contact-title">
      <div class="shell split"><div><h2 id="contact-title">${escape(text.contactTitle)}</h2><p>${escape(text.contactBody)}</p></div>
      <div class="contact-links">${Object.entries(text.contactLabels).map(([name, description]) => `<a href="${escape(links[name])}"><strong>${escape(name)}</strong><span>${escape(description)}</span></a>`).join('')}</div></div>
    </section>
  </main>`;
}

function caseStudy(text, homeHref) {
  const qualityValues = `${number(text, benchmark.loss.before, benchmark.loss.digits)} / ${number(text, benchmark.loss.after, benchmark.loss.digits)}`;
  const validations = [
    [qualityDelta(text), text.quality, `${qualityValues}. ${text.qualityDetail}`],
    [`${benchmark.checksPassed}/${benchmark.checksTotal}`, text.validation, text.validationDetail],
    [number(text, benchmark.regressionsPassed), text.regressions, text.regressionsDetail],
    [`${number(text, benchmark.kernelShare, 1)}%`, text.kernels, text.kernelsDetail],
  ];
  const sources = [
    [links.code, text.code, ''],
    [links.demo, text.demo, ''],
    [links.judging, text.judging, text.privateRepo],
    [links.results, text.archive, ''],
    [links.checks, text.archivedChecks, ''],
    [links.event, text.eventSource, ''],
  ];

  return `<main id="main" class="case-page" tabindex="-1">
    <section class="case-hero signal-stage" aria-labelledby="case-title">
      <div class="shell">
        ${link(`${homeHref}#projects`, text.back, 'case-back')}
        <p class="identity">${escape(`${text.event} / ${text.track}`)}</p>
        <h1 id="case-title">${escape(text.caseTitle)}</h1>
        <p class="case-intro">${escape(text.caseLead)}</p>
        <div class="actions">${link(links.demo, text.demo, 'button primary')}${link(links.code, text.code, 'button outline')}</div>
      </div>
    </section>
    <nav class="case-nav" aria-label="${escape(text.caseNav)}"><div class="shell">${navLinks(text.caseSections)}</div></nav>

    <section class="shell section case-challenge split" aria-labelledby="challenge-title">
      <h2 id="challenge-title">${escape(text.challenge)}</h2>
      <div><p>${escape(text.challengeBody)}</p><h3>${escape(text.stack)}</h3>${tags(stack)}</div>
    </section>

    <section class="section approach" id="approach" aria-labelledby="approach-title">
      <div class="shell split">
        <div><h2 id="approach-title">${escape(text.approach)}</h2><p>${escape(text.profiling)}</p></div>
        <dl class="patches">${text.work.map(([title, description]) => `<div><dt>${escape(title)}</dt><dd>${escape(description)}</dd></div>`).join('')}</dl>
      </div>
    </section>

    <section class="shell section" id="results" aria-labelledby="result-title">
      <h2 id="result-title">${escape(text.results)}</h2>
      <p class="section-intro">${escape(text.chartNote)}</p>
      <div class="graphs">${chart(text, 'time')}${chart(text, 'memory')}</div>
      <dl class="validation">${validations.map(([value, label, details]) => `<div>
        <dt>${escape(label)}</dt><dd><strong>${escape(value)}</strong><span>${escape(details)}</span></dd>
      </div>`).join('')}</dl>
      <p class="provenance">${escape(text.sourceNote)}</p>
    </section>

    <section class="section profile" id="team" aria-labelledby="team-title">
      <div class="shell split">
        <div><h2 id="team-title">${escape(text.team)}</h2><p>${escape(text.teamLead)}</p>${tags(text.members)}</div>
        <div><h3>${escape(text.lessons)}</h3><p>${escape(text.lessonsBody)}</p></div>
      </div>
    </section>

    <section class="shell section split" aria-labelledby="source-title">
      <h2 id="source-title">${escape(text.evidence)}</h2>
      <ul class="sources" role="list">${sources.map(([url, name, note]) => `<li>${link(url, name, 'text-link')}${note ? `<span>${escape(note)}</span>` : ''}</li>`).join('')}</ul>
    </section>
  </main>`;
}

function render(language, isCase) {
  const text = locales[language];
  const current = pagePath(language, isCase);
  const relative = (path) => posix.relative(posix.dirname(current), path);
  const homeHref = relative(pagePath(language));
  const title = isCase ? `${text.caseTitle} | ${text.name}` : `${text.name} | ${text.siteTitle}`;
  const description = isCase ? text.caseLead : text.siteDescription;
  const assets = relative('assets');

  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#f4efe8">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">
  <title>${escape(title)}</title>
  <link rel="icon" href="${assets}/icon.png" type="image/png">
  <link rel="stylesheet" href="${assets}/site.css">
</head>
<body>
  ${header(text, language, isCase, relative)}
  ${isCase ? caseStudy(text, homeHref) : home(text, relative(pagePath(language, true)))}
  ${footer(text, homeHref)}
</body>
</html>
`;
}

await mkdir(output, { recursive: true });
await cp(join(root, 'src/assets'), join(output, 'assets'), { recursive: true });
for (const language of Object.keys(locales)) {
  for (const isCase of [false, true]) {
    const target = join(output, pagePath(language, isCase));
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, render(language, isCase));
  }
}
console.log('Built 6 localized pages in dist/');
