(() => {
  'use strict';

  const statistics = document.querySelector('.statistics');
  const counters = statistics.querySelectorAll('[data-count]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 720px)');
  document.querySelectorAll('.practice-grid').forEach((track, index) => {
    const cards = [...track.children];
    const label = 'practice areas';
    track.id ||= `carousel-${index + 1}`;
    const controls = document.createElement('div');
    controls.className = 'carousel-controls';
    const arrow = (direction) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'carousel-arrow';
      button.setAttribute('aria-label', `${direction < 0 ? 'Previous' : 'Next'} ${label}`);
      button.setAttribute('aria-controls', track.id);
      button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction < 0 ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6'}"/></svg>`;
      return button;
    };
    const previous = arrow(-1);
    const next = arrow(1);
    const position = document.createElement('span');
    position.className = 'carousel-position';
    position.setAttribute('role', 'status');
    position.setAttribute('aria-atomic', 'true');
    controls.append(previous, position, next);
    track.after(controls);
    let current = 0;
    let animationFrame = null;
    const update = () => {
      const left = track.getBoundingClientRect().left;
      current = cards.reduce((closest, card, i) => Math.abs(card.getBoundingClientRect().left - left) < Math.abs(cards[closest].getBoundingClientRect().left - left) ? i : closest, 0);
      previous.disabled = current === 0;
      next.disabled = current === cards.length - 1;
      const text = `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
      if (position.textContent !== text) position.textContent = text;
    };
    const cancelSlide = () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      animationFrame = null;
      track.classList.remove('is-sliding');
    };
    const move = (direction) => {
      if (!mobile.matches || animationFrame !== null) return;
      const target = cards[Math.min(cards.length - 1, Math.max(0, current + direction))];
      const startLeft = track.scrollLeft;
      const distance = target.getBoundingClientRect().left - track.getBoundingClientRect().left;
      if (reducedMotion.matches) {
        track.scrollTo({ left: startLeft + distance, behavior: 'instant' });
        update();
        return;
      }
      track.classList.add('is-sliding');
      const started = performance.now();
      const animate = (time) => {
        const progress = Math.min((time - started) / 320, 1);
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        track.scrollTo({ left: startLeft + distance * eased, behavior: 'instant' });
        if (progress < 1) animationFrame = requestAnimationFrame(animate);
        else { cancelSlide(); update(); }
      };
      animationFrame = requestAnimationFrame(animate);
    };
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('keydown', event => {
      if (!mobile.matches || event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('pointerdown', cancelSlide, { passive: true });
    track.addEventListener('wheel', cancelSlide, { passive: true });
    const sync = () => {
      cancelSlide();
      if (mobile.matches) track.tabIndex = 0;
      else track.removeAttribute('tabindex');
      requestAnimationFrame(update);
    };
    mobile.addEventListener('change', sync);
    reducedMotion.addEventListener('change', cancelSlide);
    window.addEventListener('resize', sync);
    sync();
  });
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      statistics.classList.add('is-counting');
      const start = performance.now();
      const animate = (time) => {
        const progress = Math.min((time - start) / 1500, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counters.forEach(counter => {
          counter.textContent = Math.round(Number(counter.dataset.count) * eased) + (counter.dataset.suffix || '');
        });
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, { threshold: 0.4 });
    observer.observe(statistics);
  }
})();
