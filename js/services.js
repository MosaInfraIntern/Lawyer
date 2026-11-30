(() => {
  'use strict';

  const links = [...document.querySelectorAll('.services-index a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const hero = document.querySelector('.services-intro');
  const mobile = window.matchMedia('(max-width: 720px)');
  const practiceIndex = document.querySelector('.services-index');
  const picker = document.createElement('div');
  picker.className = 'services-picker';
  const label = document.createElement('label');
  label.htmlFor = 'practice-area-select';
  label.textContent = 'Choose a practice area';
  const select = document.createElement('select');
  select.id = 'practice-area-select';
  select.setAttribute('aria-controls', 'practice-area-details');
  document.querySelector('.service-details').id = 'practice-area-details';
  links.forEach((link, index) => {
    select.add(new Option(link.textContent, sections[index].id));
  });
  picker.append(label, select);
  practiceIndex.append(picker);
  practiceIndex.classList.add('has-picker');
  let selectedIndex = Math.max(0, sections.findIndex(section => `#${section.id}` === window.location.hash));
  let currentIndex = -1;
  let frame = 0;

  const setCurrent = index => {
    if (index === currentIndex) return;
    links[currentIndex]?.removeAttribute('aria-current');
    sections[currentIndex]?.classList.remove('is-current');
    links[index].setAttribute('aria-current', 'location');
    sections[index].classList.add('is-current');
    currentIndex = index;
  };

  const syncSelection = () => {
    select.value = sections[selectedIndex].id;
    sections.forEach((section, index) => section.classList.toggle('is-selected', index === selectedIndex));
    document.querySelector('.service-details').classList.add('has-picker');
    if (mobile.matches) setCurrent(selectedIndex);
  };

  select.addEventListener('change', () => {
    selectedIndex = sections.findIndex(section => section.id === select.value);
    syncSelection();
    history.replaceState(null, '', `#${select.value}`);
  });
  window.addEventListener('hashchange', () => {
    const index = sections.findIndex(section => `#${section.id}` === window.location.hash);
    if (index >= 0) {
      selectedIndex = index;
      syncSelection();
    }
  });
  mobile.addEventListener('change', () => {
    syncSelection();
    scheduleUpdate();
  });
  syncSelection();

  const updateScrollState = () => {
    frame = 0;
    if (mobile.matches) {
      setCurrent(selectedIndex);
      return;
    }
    const scrollY = Math.max(0, window.scrollY);
    const offset = Number.parseFloat(getComputedStyle(sections[0]).scrollMarginTop);
    const currentSection = sections.findLastIndex(section => section.getBoundingClientRect().top <= offset + 1);
    const atPageEnd = scrollY > 0 && scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const nextIndex = atPageEnd ? links.length - 1 : Math.max(0, currentSection);
    setCurrent(nextIndex);
  };

  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(updateScrollState);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  updateScrollState();

  const heroContact = hero.querySelector('.services-contact');
  const servicesBody = document.querySelector('.services-body');
  heroContact.addEventListener('focus', () => {
    if (heroContact.matches(':focus-visible') && heroContact.getBoundingClientRect().bottom > servicesBody.getBoundingClientRect().top) {
      window.scrollTo(0, 0);
    }
  });

  const video = document.querySelector('.services-background-video');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const showStill = () => video.classList.remove('is-ready');

  const syncBackground = () => {
    if (reducedMotion.matches) {
      video.pause();
      showStill();
      return;
    }
    video.play().catch(showStill);
  };

  video.addEventListener('playing', () => video.classList.add('is-ready'));
  video.addEventListener('error', showStill);
  reducedMotion.addEventListener('change', syncBackground);
  syncBackground();
})();
