(() => {
  'use strict';

  const root = document.documentElement;
  const loader = document.querySelector('.page-loader');
  if (!loader || !root.classList.contains('is-loading')) return;

  const started = performance.now();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(window.pageLoaderFallback);
    root.classList.remove('is-loading');
    root.classList.add('is-loaded');
    setTimeout(() => {
      loader.remove();
      root.classList.remove('is-loaded');
    }, reducedMotion.matches ? 0 : 450);
  };

  const readyImage = image => new Promise(resolve => {
    const decode = () => {
      if (image.naturalWidth && typeof image.decode === 'function') image.decode().catch(() => {}).then(resolve);
      else resolve();
    };
    image.addEventListener('load', decode, { once: true });
    image.addEventListener('error', resolve, { once: true });
    image.loading = 'eager';
    if (image.complete) decode();
  });

  const images = [...document.images].map(readyImage);
  const backgroundSources = new Set();
  document.querySelectorAll('.hero-portrait, .about-portrait, .practice-section, .services-intro').forEach(element => {
    for (const match of getComputedStyle(element).backgroundImage.matchAll(/url\(["']?(.*?)["']?\)/g)) {
      backgroundSources.add(match[1]);
    }
  });
  backgroundSources.forEach(source => {
    const image = new Image();
    image.src = source;
    images.push(readyImage(image));
  });

  const fontReady = document.fonts
    ? Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1500))])
    : Promise.resolve();
  Promise.allSettled([...images, fontReady]).then(() => {
    const remaining = reducedMotion.matches ? 0 : Math.max(0, 1000 - (performance.now() - started));
    setTimeout(dismiss, remaining);
  });
  window.addEventListener('pageshow', event => { if (event.persisted) dismiss(); });
})();

(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  if (!header) return;
  const sectionSelector = header.getAttribute('data-header-section');
  const headerSection = sectionSelector
    ? document.querySelector(sectionSelector)
    : null;

  const toggle = header.querySelector('.menu-toggle');
  const navigation = header.querySelector('.navigation');
  const mobile = window.matchMedia('(max-width: 720px)');
  if (toggle && navigation) {
    header.classList.add('has-menu');
    toggle.hidden = false;
    const setMenuOpen = (open, restoreFocus = false) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      navigation.classList.toggle('is-open', open);
      if (restoreFocus) toggle.focus();
    };
    toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    navigation.addEventListener('click', event => {
      if (event.target.closest('a')) setMenuOpen(false, mobile.matches);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenuOpen(false, true);
    });
    document.addEventListener('click', event => {
      if (!header.contains(event.target)) setMenuOpen(false);
    });
    mobile.addEventListener('change', () => {
      const focusInside = navigation.contains(document.activeElement);
      setMenuOpen(false, mobile.matches && focusInside);
    });
  }

  let scheduled = false;
  const updateProgress = () => {
    scheduled = false;
    const page = document.scrollingElement || document.documentElement;
    if (header.classList.contains('home-header')) {
      header.classList.toggle('overlay-header', mobile.matches);
      header.classList.toggle('is-scrolled', page.scrollTop > 0);
    }
    if (headerSection) {
      header.classList.toggle('is-scrolled', headerSection.getBoundingClientRect().top <= header.getBoundingClientRect().bottom);
    }
    const distance = page.scrollHeight - page.clientHeight;
    const progress = distance > 0 ? Math.min(1, Math.max(0, page.scrollTop / distance)) : 0;
    header.style.setProperty('--scroll-progress', progress);
  };
  const scheduleUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateProgress);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleUpdate).observe(document.body);
  }
  updateProgress();
})();
