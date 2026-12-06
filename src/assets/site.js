(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const header = document.querySelector('.header');
  const progress = header.querySelector('.scroll-progress span');
  const caseNav = document.querySelector('.case-nav');
  const caseIndicator = caseNav.querySelector('.case-nav-indicator');
  const sections = navigationTargets(header.querySelector('.primary-nav'));
  const caseSections = navigationTargets(caseNav);
  let active = null;
  let activeCase = null;
  let caseGeometryChanged = true;
  let scrollFrame = 0;

  function navigationTargets(nav) {
    return [...nav.querySelectorAll('a')].map((anchor) => ({
      anchor,
      section: document.getElementById(anchor.hash.slice(1)),
    })).reverse();
  }

  function currentLocation(targets, threshold) {
    return targets.find(({ section }) => section.getBoundingClientRect().top <= threshold)?.anchor;
  }

  function markCurrent(previous, current) {
    previous?.removeAttribute('aria-current');
    current?.setAttribute('aria-current', 'location');
  }

  function updateScroll() {
    scrollFrame = 0;
    const scrollable = root.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0})`;
    const headerBottom = header.getBoundingClientRect().bottom;
    const current = currentLocation(sections, headerBottom + 100);
    if (current !== active) {
      markCurrent(active, current);
      active = current;
    }

    const navBounds = caseNav.getBoundingClientRect();
    const navEdge = Math.max(headerBottom, Math.min(navBounds.bottom, headerBottom + navBounds.height));
    const currentCase = currentLocation(caseSections, navEdge + 64) ?? caseSections.at(-1).anchor;
    if (currentCase !== activeCase || caseGeometryChanged) {
      markCurrent(activeCase, currentCase);
      caseIndicator.style.setProperty('--case-link-x', `${currentCase.offsetLeft}px`);
      caseIndicator.style.setProperty('--case-link-width', currentCase.offsetWidth);
      activeCase = currentCase;
      caseGeometryChanged = false;
    }
  }

  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }

  function updateNavigationSize() {
    root.style.setProperty('--header-height', `${header.offsetHeight}px`);
    root.style.setProperty('--case-nav-height', `${caseNav.offsetHeight}px`);
    caseGeometryChanged = true;
    scheduleScroll();
  }

  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', updateNavigationSize);
  addEventListener('pageshow', scheduleScroll);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateNavigationSize);
    observer.observe(header);
    observer.observe(caseNav);
  }
  updateNavigationSize();

  for (const anchor of header.querySelectorAll('.language')) {
    anchor.addEventListener('click', () => { anchor.hash = location.hash; });
  }

  let finishPortraitIntro;

  function playPortraitIntro(hero, replay = false) {
    if (motion.matches || document.hidden || !hero.animate || (!replay && (location.hash || scrollY > 4))) return;
    finishPortraitIntro?.();

    const stage = hero.querySelector('[data-portrait]');
    const portrait = stage.querySelector('[data-portrait-lock]');
    const skip = stage.querySelector('[data-intro-skip]');
    const layer = stage.querySelector('[data-intro-fragments]');
    const template = stage.querySelector('[data-intro-template]');
    const title = hero.querySelector('h1');
    const image = portrait.querySelector('img');
    const lifecycle = new AbortController();
    const { signal } = lifecycle;
    const animations = [];
    const cutoff = setTimeout(finish, 900);

    function finish() {
      if (signal.aborted) return;
      clearTimeout(cutoff);
      lifecycle.abort();
      for (const animation of animations) animation.cancel();
      layer.replaceChildren();
      if (document.activeElement === skip) hero.querySelector('.primary').focus({ preventScroll: true });
      skip.hidden = true;
      hero.dataset.intro = 'settled';
      if (finishPortraitIntro === finish) finishPortraitIntro = null;
    }
    finishPortraitIntro = finish;

    skip.addEventListener('click', finish, { signal });
    addEventListener('scroll', finish, { passive: true, signal });
    addEventListener('hashchange', finish, { signal });
    addEventListener('pagehide', finish, { signal });
    addEventListener('pointerdown', (event) => {
      if (!skip.contains(event.target)) finish();
    }, { passive: true, signal });
    addEventListener('keydown', (event) => {
      if (event.key === 'Escape') finish();
    }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) finish();
    }, { signal });
    motion.addEventListener('change', finish, { signal });

    image.decode().then(() => {
      if (signal.aborted) return;
      clearTimeout(cutoff);

      const compact = matchMedia('(max-width: 46rem), (pointer: coarse)').matches;
      const duration = compact ? 1110 : 2050;
      const step = compact ? 31 : 48;
      const trajectories = [
        [-95, -176, -18], [105, -210, 29], [-115, 54, 22],
        [-64, -227, -35], [109, 49, -26], [152, -115, 16],
        [-127, -220, 34], [137, -123, -32], [-140, 80, -16],
      ];
      const fragments = [...template.content.cloneNode(true).children].slice(0, compact ? 5 : trajectories.length);
      layer.replaceChildren(...fragments);
      hero.dataset.intro = 'playing';
      skip.hidden = false;

      for (const [index, card] of fragments.entries()) {
        const [x, y, angle] = trajectories[index];
        const cardBounds = card.getBoundingClientRect();
        const portraitBounds = portrait.getBoundingClientRect();
        const targetX = portraitBounds.left + portraitBounds.width / 2 - cardBounds.left - cardBounds.width / 2;
        const targetY = portraitBounds.top + portraitBounds.height / 2 - cardBounds.top - cardBounds.height / 2;
        animations.push(card.animate([
          { transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`, opacity: 0, offset: 0, easing: 'cubic-bezier(.48,0,.9,.55)' },
          { transform: `translateY(12px) rotate(${angle * 0.35}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(.15,.8,.3,1)' },
          { transform: `translateY(-8px) rotate(${angle * 0.2}deg)`, opacity: 1, offset: 0.52 },
          { transform: `translateY(0) rotate(${angle * 0.15}deg)`, opacity: 1, offset: 0.65, easing: 'cubic-bezier(.65,.02,.95,.35)' },
          { transform: `translate(${targetX}px, ${targetY}px) rotate(${angle * 2}deg) scale(.05)`, opacity: 0 },
        ], { duration, delay: index * step, fill: 'both' }));
      }

      animations.push(portrait.animate([
        { transform: 'translate(0, 2%) scale(.96)' },
        { transform: 'translate(0, 2%) scale(.96)', offset: 0.65 },
        { transform: 'translate(0) rotate(0) scale(1)' },
      ], { duration, easing: 'cubic-bezier(.25,.7,.25,1)', fill: 'both' }));
      animations.push(title.animate([
        { transform: 'translateY(0.17em)' },
        { transform: 'translateY(0)' },
      ], { duration: compact ? 250 : 420, delay: duration * 0.52, easing: 'cubic-bezier(.2,.75,.25,1)' }));

      Promise.allSettled(animations.map((animation) => animation.finished)).then(finish);
    }).catch(finish);
  }

  const cover = document.querySelector('[data-intro]');
  if (cover) {
    const stage = cover.querySelector('[data-portrait]');
    const frame = stage.querySelector('.portrait-frame');
    const color = stage.querySelector('[data-color-control]');
    const replay = stage.querySelector('[data-replay]');

    color.hidden = false;
    color.addEventListener('click', () => {
      const enabled = color.getAttribute('aria-pressed') !== 'true';
      color.setAttribute('aria-pressed', String(enabled));
      stage.dataset.color = enabled ? 'on' : 'off';
    });
    frame.addEventListener('pointermove', (event) => {
      if (!finePointer.matches || event.pointerType === 'touch') return;
      const bounds = frame.getBoundingClientRect();
      frame.style.setProperty('--reveal-x', `${100 * (event.clientX - bounds.left) / bounds.width}%`);
      frame.style.setProperty('--reveal-y', `${100 * (event.clientY - bounds.top) / bounds.height}%`);
      frame.classList.add('is-pointed');
    });
    frame.addEventListener('pointerleave', () => frame.classList.remove('is-pointed'));
    frame.addEventListener('pointercancel', () => frame.classList.remove('is-pointed'));

    function updateReplay() {
      replay.disabled = motion.matches;
      replay.title = motion.matches ? replay.dataset.motionLabel : '';
    }
    replay.hidden = false;
    replay.addEventListener('click', () => playPortraitIntro(cover, true));
    motion.addEventListener('change', updateReplay);
    updateReplay();
    playPortraitIntro(cover);
  }

  const benchmark = document.querySelector('[data-benchmark]');
  const status = benchmark.querySelector('[data-benchmark-status]');
  const art = benchmark.querySelector('[data-parallax]');
  const glint = art.querySelector('.art-sweep');
  let currentSweep;
  benchmark.addEventListener('change', (event) => {
    const control = event.target;
    if (control.name !== 'benchmark') return;
    const values = benchmark.querySelector(`[data-bench-state="${control.value}"]`);
    const entries = [...values.querySelectorAll('div')].map((entry) => (
      `${entry.querySelector('dt').textContent} ${entry.querySelector('dd').textContent}`
    ));
    status.textContent = [control.labels[0].textContent, ...entries].join('. ');
    if (!motion.matches) {
      currentSweep?.cancel();
      currentSweep = glint.animate([
        { transform: 'translateX(-120%)' },
        { transform: 'translateX(120%)' },
      ], 680);
    }
  });

  function trackPointer(artwork) {
    let frame = 0;
    let pointer;

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      artwork.style.removeProperty('--pointer-x');
      artwork.style.removeProperty('--pointer-y');
    }

    artwork.addEventListener('pointermove', (event) => {
      if (motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
      pointer = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = artwork.getBoundingClientRect();
        artwork.style.setProperty('--pointer-x', (pointer.clientX - bounds.left) / bounds.width);
        artwork.style.setProperty('--pointer-y', (pointer.clientY - bounds.top) / bounds.height);
      });
    });
    artwork.addEventListener('pointerleave', reset);
    artwork.addEventListener('pointercancel', reset);
    motion.addEventListener('change', reset);
    finePointer.addEventListener('change', reset);
  }

  trackPointer(art);
  const portrait = document.querySelector('[data-portrait]');
  if (portrait) trackPointer(portrait);
  const heroAction = document.querySelector('.hero .primary');
  if (heroAction) trackPointer(heroAction);
  motion.addEventListener('change', () => currentSweep?.cancel());

  const previewLink = document.querySelector('[data-erp-preview]');
  const preview = document.querySelector('.erp-preview');
  if (typeof preview.showModal === 'function') {
    previewLink.setAttribute('aria-haspopup', 'dialog');
    previewLink.addEventListener('click', (event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.showModal();
    });
    preview.querySelector('[data-close-preview]').addEventListener('click', () => preview.close());
    preview.addEventListener('click', (event) => {
      if (event.target === preview) preview.close();
    });
    preview.addEventListener('close', () => previewLink.focus({ preventScroll: true }));
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!motion.matches) entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.18 });
    for (const element of document.querySelectorAll('[data-reveal]')) observer.observe(element);
  }
})();
