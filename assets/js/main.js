document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const enterElements = document.querySelectorAll('[data-enter]');
requestAnimationFrame(() => enterElements.forEach((element) => element.classList.add('is-ready')));

const revealElements = document.querySelectorAll('.reveal');
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      instance.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

const parallaxLayer = document.querySelector('[data-parallax]');
if (parallaxLayer && !prefersReducedMotion) {
  let ticking = false;
  const updateParallax = () => {
    const offset = Math.min(26, Math.max(0, window.scrollY * 0.035));
    parallaxLayer.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(updateParallax);
    ticking = true;
  }, { passive: true });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Detail-page entrance sequence. The fallback timer prevents hidden content.
const pageEnterElements = document.querySelectorAll('.page-enter');
const showPageEntrance = () => pageEnterElements.forEach((element) => element.classList.add('entered'));
if (pageEnterElements.length) {
  requestAnimationFrame(() => requestAnimationFrame(showPageEntrance));
  window.setTimeout(showPageEntrance, 1000);
}

document.querySelectorAll('[data-filter-group]').forEach((group) => {
  const targetSelector = group.dataset.filterTarget;
  const cards = document.querySelectorAll(targetSelector);
  group.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    group.querySelectorAll('[data-filter]').forEach((item) => {
      item.classList.toggle('is-active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    const selected = button.dataset.filter;
    cards.forEach((card) => {
      const matches = selected === 'all' || card.dataset.category === selected;
      card.classList.toggle('is-hidden', !matches);
    });
  });
});

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
  const status = contactForm.querySelector('.form-status');
  const validateField = (field) => {
    const wrapper = field.closest('.form-field') || field.closest('.consent');
    const error = wrapper?.querySelector('.form-error');
    let message = '';
    if (field.validity.valueMissing) message = '필수 항목을 입력해 주세요.';
    else if (field.validity.typeMismatch) message = '올바른 이메일 형식을 입력해 주세요.';
    else if (field.validity.patternMismatch) message = '연락처 형식을 확인해 주세요.';
    wrapper?.classList.toggle('field-invalid', Boolean(message));
    if (error) error.textContent = message;
    return !message;
  };
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const requiredFields = [...contactForm.querySelectorAll('[required]')];
    const valid = requiredFields.map(validateField).every(Boolean);
    if (!valid) {
      status.textContent = '입력 내용을 확인해 주세요.';
      contactForm.querySelector(':invalid')?.focus();
      return;
    }
    status.textContent = '현재 문의 전송 시스템이 연결되어 있지 않습니다. 입력 내용은 전송되지 않았습니다.';
  });
  contactForm.addEventListener('input', (event) => {
    if (event.target.matches('[required]')) validateField(event.target);
  });
}
