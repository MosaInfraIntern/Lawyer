(() => {
  'use strict';
      const consultationForm = document.querySelector('.consultation-form');
      const stages = [...consultationForm.querySelectorAll('.form-stage')];
      const progressSteps = [...consultationForm.querySelectorAll('.form-progress li')];
      const backButton = consultationForm.querySelector('.form-back');
      const nextButton = consultationForm.querySelector('.consultation-submit');
      const formStatus = consultationForm.querySelector('.form-status');
      const practiceArea = consultationForm.querySelector('#practice-area');
      const otherPracticeField = consultationForm.querySelector('.other-practice-field');
      const otherPracticeInput = otherPracticeField.querySelector('input');
      const updateOtherPractice = () => {
        const otherSelected = practiceArea.value === 'other';
        otherPracticeField.hidden = !otherSelected;
        otherPracticeInput.disabled = !otherSelected;
        otherPracticeInput.required = otherSelected;
      };
      practiceArea.addEventListener('change', updateOtherPractice);
      updateOtherPractice();
      const mobileForm = window.matchMedia('(max-width: 720px)');
      const stageTitle = document.createElement('h3');
      stageTitle.className = 'form-stage-title';
      stageTitle.tabIndex = -1;
      consultationForm.querySelector('.form-progress').before(stageTitle);
      const updateStageTitle = (index) => {
        const legend = stages[index].querySelector('legend');
        stageTitle.replaceChildren(...[...legend.childNodes].map(node => node.cloneNode(true)));
      };
      let currentStage = 0;
      updateStageTitle(currentStage);
      const showStage = (index) => {
        currentStage = index;
        stages.forEach((stage, stageIndex) => {
          stage.hidden = stageIndex !== index;
          stage.disabled = stageIndex !== index;
        });
        progressSteps.forEach((step, stepIndex) => {
          if (stepIndex === index) step.setAttribute('aria-current', 'step');
          else step.removeAttribute('aria-current');
          step.classList.toggle('is-complete', stepIndex < index);
        });
        backButton.hidden = index === 0;
        nextButton.textContent = index === stages.length - 1 ? 'Free Consultation' : 'Next';
        formStatus.hidden = true;
        updateStageTitle(index);
        (mobileForm.matches ? stageTitle : stages[index].querySelector('legend')).focus({ preventScroll: true });
        if (dialog.open && mobileForm.matches) dialogContent.scrollTop = 0;
      };
      backButton.addEventListener('click', () => showStage(currentStage - 1));
      consultationForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const invalidField = [...stages[currentStage].querySelectorAll('input, select, textarea')].find(field => !field.checkValidity());
        if (invalidField) { invalidField.reportValidity(); return; }
        if (currentStage < stages.length - 1) { showStage(currentStage + 1); return; }
        formStatus.textContent = 'This is a form preview. No request has been sent.';
        formStatus.hidden = false;
      });

  const contactTab = document.querySelector('.contact-tab');
  const dialog = document.querySelector('.contact-dialog');
  const dialogContent = dialog.querySelector('.contact-dialog-content');
  const closeButton = dialog.querySelector('.contact-dialog-close');
  const inlineForm = !dialog.contains(consultationForm);
  const placeholder = document.createElement('div');
  placeholder.className = 'consultation-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  let returnFocus;

  const updateContactTab = () => {
    if (!contactTab) return;
    const y = window.innerHeight / 2;
    const sections = [...document.querySelectorAll('main > section, .services-page, .service-detail, .site-footer')];
    const current = sections.filter(section => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= y && bounds.bottom > y;
    }).pop();
    const inlineContactVisible = current?.id === 'services' && window.matchMedia('(max-width: 720px)').matches;
    contactTab.hidden = !current || current.id === 'consultation' || inlineContactVisible || dialog.open;
    contactTab.dataset.theme = current?.dataset.contactTheme || 'red';
  };
  let scheduled = false;
  const scheduleUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; updateContactTab(); });
  };
  if (contactTab) {
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
  }

  const openContactDialog = (event) => {
    returnFocus = event.currentTarget;
    if (inlineForm) {
      placeholder.style.minHeight = consultationForm.getBoundingClientRect().height + 'px';
      consultationForm.before(placeholder);
      dialogContent.append(consultationForm);
    }
    dialog.showModal();
    document.body.classList.add('contact-modal-open');
    updateContactTab();
  };
  document.querySelectorAll('button[aria-haspopup="dialog"][aria-controls="contact-dialog"]').forEach(button => {
    button.addEventListener('click', openContactDialog);
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button, input, select, textarea, [tabindex]')]
      .filter(control => !control.disabled && control.tabIndex >= 0 && control.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (inlineForm) placeholder.replaceWith(consultationForm);
    document.body.classList.remove('contact-modal-open');
    updateContactTab();
    if (returnFocus && !returnFocus.hidden) returnFocus.focus({ preventScroll: true });
  });
  updateContactTab();
})();
