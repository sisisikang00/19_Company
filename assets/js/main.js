// 문의 내용은 Supabase에 저장됩니다. 이 키는 공개용(anon) 키이며, 읽기는 행 수준 보안으로 막혀 있습니다.
const SUPABASE_URL = 'https://gnvjphpamqhcrgndbvfh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdudmpwaHBhbXFoY3JnbmRidmZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjkyMTYsImV4cCI6MjExMTgwNTIxNn0.o4hyvGgriV89qj1nXYbymCnst2efoxubwU3NYmDLF54';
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
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const requiredFields = [...contactForm.querySelectorAll('[required]')];
    const valid = requiredFields.map(validateField).every(Boolean);
    if (!valid) {
      status.textContent = '입력 내용을 확인해 주세요.';
      contactForm.querySelector(':invalid')?.focus();
      return;
    }
    const data = new FormData(contactForm);
    const payload = {
      name: String(data.get('name') || '').trim(),
      company: String(data.get('company') || '').trim() || null,
      phone: String(data.get('phone') || '').trim(),
      email: String(data.get('email') || '').trim(),
      inquiry_type: String(data.get('type') || ''),
      message: String(data.get('message') || '').trim()
    };
    const submitButton = contactForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    status.textContent = '접수 중입니다…';
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Prefer: 'return=minimal' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      contactForm.reset();
      status.textContent = '문의가 접수되었습니다. 남겨 주신 연락처로 확인 후 연락드리겠습니다.';
    } catch (error) {
      status.textContent = '접수 중 문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.';
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
  contactForm.addEventListener('input', (event) => {
    if (event.target.matches('[required]')) validateField(event.target);
  });
}

document.querySelectorAll('.faq-list details').forEach((details) => {
  const summary = details.querySelector('summary');
  const content = details.querySelector('p');
  if (!summary || !content || prefersReducedMotion) return;
  summary.addEventListener('click', (event) => {
    event.preventDefault();
    const opening = !details.open;
    const start = details.offsetHeight;
    if (opening) details.open = true;
    const end = opening ? summary.offsetHeight + content.offsetHeight + 44 : summary.offsetHeight + 44;
    const animation = details.animate({ height: [`${start}px`, `${end}px`] }, { duration: 300, easing: 'ease' });
    let finalized = false;
    const finalize = () => {
      if (finalized) return;
      finalized = true;
      details.open = opening;
      details.style.height = '';
    };
    animation.onfinish = finalize;
    window.setTimeout(finalize, 340);
  });
});

document.querySelectorAll('.faq-question').forEach((button) => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    item?.classList.toggle('is-open', !expanded);
  });
});
