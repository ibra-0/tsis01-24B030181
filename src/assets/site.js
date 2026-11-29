(() => {
  'use strict';

  document.documentElement.classList.add('js');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.header');
  const progress = header.querySelector('.scroll-progress span');
  const sections = [...header.querySelectorAll('.primary-nav a')].map((anchor) => ({
    anchor,
    section: document.getElementById(anchor.hash.slice(1)),
  })).reverse();
  let active = null;
  let scrollFrame = 0;

  function updateScroll() {
    scrollFrame = 0;
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0})`;
    const threshold = header.getBoundingClientRect().bottom + 100;
    const current = sections.find(({ section }) => section.getBoundingClientRect().top <= threshold)?.anchor;
    if (current !== active) {
      active?.removeAttribute('aria-current');
      current?.setAttribute('aria-current', 'location');
      active = current;
    }
  }

  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }

  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', scheduleScroll);
  addEventListener('pageshow', scheduleScroll);
  scheduleScroll();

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

  let artFrame = 0;
  let pointer;

  function resetArt() {
    cancelAnimationFrame(artFrame);
    artFrame = 0;
    art.style.removeProperty('--float-x');
    art.style.removeProperty('--float-y');
  }

  art.addEventListener('pointermove', (event) => {
    if (motion.matches || event.pointerType === 'touch') return;
    pointer = event;
    if (artFrame) return;
    artFrame = requestAnimationFrame(() => {
      artFrame = 0;
      const bounds = art.getBoundingClientRect();
      const x = (pointer.clientX - bounds.left) / bounds.width - 0.5;
      const y = (pointer.clientY - bounds.top) / bounds.height - 0.5;
      art.style.setProperty('--float-x', `${x * 20}px`);
      art.style.setProperty('--float-y', `${y * 16}px`);
    });
  });
  art.addEventListener('pointerleave', resetArt);
  motion.addEventListener('change', () => {
    resetArt();
    currentSweep?.cancel();
  });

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
