(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav-links');
  const closeNav = () => {
    nav?.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Open navigation');
  };
  navToggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open') ?? false;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  window.matchMedia('(min-width: 901px)').addEventListener?.('change', e => { if (e.matches) closeNav(); });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav?.classList.contains('open')) {
      closeNav();
      navToggle?.focus();
    }
  });
  document.addEventListener('click', e => {
    if (nav?.classList.contains('open') && e.target instanceof Node &&
      !nav.contains(e.target) && !navToggle?.contains(e.target)) closeNav();
  });
  const blocks = document.querySelectorAll('[data-reveal]');
  document.querySelectorAll('.story-panels, .process-grid, .role-grid').forEach(grid => {
    [...grid.children].forEach((card, i) => card.style.setProperty('--reveal-delay', `${(i % 3) * 65}ms`));
  });
  const visual = document.querySelector('.hero-visual');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver((entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -15px 0px' });
    blocks.forEach(block => observer.observe(block));
    document.documentElement.classList.add('motion-ready');
    if (visual) {
      const visualObserver = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
      }, { threshold: 0.15 });
      visualObserver.observe(visual);
    }
  } else {
    blocks.forEach(block => block.classList.add('visible'));
  }
  reduced.addEventListener?.('change', e => {
    if (e.matches) {
      document.documentElement.classList.remove('motion-ready');
      blocks.forEach(block => block.classList.add('visible'));
    }
  });
  const progress = document.querySelector('.progress');
  const stickyHeader = document.querySelector('.nav');
  const sectionLinks = [...(nav?.querySelectorAll('a[href^="#"]') ?? [])];
  const sections = sectionLinks.map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(item => item.section);
  let scheduled = false;
  const updateScroll = () => {
    scheduled = false;
    stickyHeader?.classList.toggle('is-scrolled', window.scrollY > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    const marker = Math.min(240, window.innerHeight * .34);
    let active = null;
    for (const item of sections) if (item.section.getBoundingClientRect().top <= marker) active = item.link;
    for (const { link } of sections) {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  const scheduleScroll = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateScroll);
  };
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  scheduleScroll();

  const filters = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.role-card')];
  filters.forEach(filter => filter.addEventListener('click', () => {
    const group = filter.dataset.filter;
    filters.forEach(button => {
      const active = button === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    cards.forEach(card => {
      card.hidden = group !== 'all' && card.dataset.group !== group;
      if (!card.hidden) card.classList.add('visible');
    });
  }));
  // Keep a real, keyboard-accessible three-way preference:
  // device (auto), explicit light and explicit dark.
  const theme = window.__agentivaTheme;
  const themeButtons = [...document.querySelectorAll('[data-theme-choice]')];
  const syncThemeControls = () => {
    const selected = theme?.getChoice?.() ?? 'auto';
    for (const button of themeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === selected));
    }
  };
  for (const button of themeButtons) {
    button.addEventListener('click', () => {
      if (theme?.setChoice?.(button.dataset.themeChoice)) syncThemeControls();
    });
  }
  window.addEventListener('agentiva-theme-change', syncThemeControls);
  syncThemeControls();
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
