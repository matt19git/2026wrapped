const slides = [...document.querySelectorAll('.slide')];
const app = document.querySelector('#app');
const gate = document.querySelector('#gate');
const gateForm = document.querySelector('#gate-form');
const passwordInput = document.querySelector('#password-input');
const gateError = document.querySelector('#gate-error');
const progressFill = document.querySelector('#progress-fill');
const slideCount = document.querySelector('#slide-count');
const prevButton = document.querySelector('#prev-button');
const nextButton = document.querySelector('#next-button');
let current = 0;
let locked = true;

async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function unlock() {
  locked = false;
  gate.classList.add('opening');
  app.classList.remove('is-locked');
  setTimeout(() => gate.remove(), 700);
  showSlide(0, 'unlock');
}

async function checkPassword(event) {
  event.preventEvent?.();
  event.preventDefault();
  const hash = window.REL_WRAPPED_PASSWORD_HASH;
  if (!hash) {
    gateError.textContent = 'This preview needs a private password configuration.';
    return;
  }
  const entered = await sha256(passwordInput.value);
  if (entered === hash.toLowerCase()) unlock();
  else {
    gateError.textContent = 'Not quite — try the secret again.';
    passwordInput.select();
  }
}

gateForm.addEventListener('submit', checkPassword);

function animateCount(element) {
  const target = Number(element.dataset.count);
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function showSlide(index, direction = 'next') {
  if (locked || index < 0 || index >= slides.length) return;
  const old = slides[current];
  const next = slides[index];
  if (old === next) {
    animateSlideStats(next);
    return;
  }
  old.classList.remove('active');
  old.classList.add(direction === 'next' ? 'exit-left' : 'slide-enter-right');
  next.classList.remove('exit-left', 'slide-enter-right');
  next.classList.add('active');
  setTimeout(() => old.classList.remove('exit-left', 'slide-enter-right'), 850);
  current = index;
  const oldVideo = old.querySelector('video');
  if (oldVideo) oldVideo.pause();
  const activeVideo = next.querySelector('video');
  if (activeVideo) activeVideo.play().catch(() => {});
  updateNavigation();
  animateSlideStats(next);
}

function animateSlideStats(slide) {
  slide.querySelectorAll('[data-count]').forEach(element => {
    if (!element.dataset.counted) {
      element.dataset.counted = 'true';
      animateCount(element);
    }
  });
}

function updateNavigation() {
  progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;
  slideCount.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  prevButton.disabled = current === 0;
  nextButton.disabled = current === slides.length - 1;
}

prevButton.addEventListener('click', () => showSlide(current - 1, 'prev'));
nextButton.addEventListener('click', () => showSlide(current + 1, 'next'));
document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => showSlide(current + 1)));
document.querySelector('#brand-button').addEventListener('click', () => showSlide(0));
document.querySelector('#replay-button').addEventListener('click', () => showSlide(0));

let touchStartX = 0;
document.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
document.addEventListener('touchend', event => {
  const distance = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(distance) > 55) distance < 0 ? showSlide(current + 1) : showSlide(current - 1, 'prev');
}, { passive: true });

document.addEventListener('keydown', event => {
  if (locked) return;
  if (['ArrowRight', ' '].includes(event.key)) showSlide(current + 1);
  if (event.key === 'ArrowLeft') showSlide(current - 1, 'prev');
});

updateNavigation();
