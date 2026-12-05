(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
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
      if (motion.matches || event.pointerType === 'touch') return;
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
    motion.addEventListener('change', reset);
  }

  trackPointer(art);
  const portrait = document.querySelector('[data-portrait]');
  if (portrait) trackPointer(portrait);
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
