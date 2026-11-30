(() => {
  'use strict';

  const section = document.querySelector('.profile-approach, .services-process');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!section || reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const items = section.querySelectorAll('h2, .profile-steps > div, .services-process-steps > li');
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.forEach((entry, index) => {
      entry.target.style.setProperty('--reveal-delay', `${index * 100}ms`);
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  items.forEach(item => {
    item.classList.add('scroll-reveal');
    observer.observe(item);
  });

  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    observer.disconnect();
    items.forEach(item => item.classList.add('is-revealed'));
  });
})();
