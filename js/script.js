import { projects } from './projects.js';
import { setupSkills } from './skills.js';

const ui = window.PortfolioUI;
ui.setupEntrances();

function setupMarquee() {
  const field = document.querySelector('.artwork');
  const track = field.querySelector('.artwork-track');
  const originals = track.firstElementChild;
  const copy = originals.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  for (const item of copy.querySelectorAll('[data-reveal]')) {
    item.removeAttribute('data-reveal');
    item.removeAttribute('data-delay');
  }
  for (const button of copy.querySelectorAll('button')) button.tabIndex = -1;
  track.append(copy);
  field.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || matchMedia('(hover: hover)').matches) return;
    const show = !button.classList.contains('is-color');
    field.querySelector('.is-color')?.classList.remove('is-color');
    button.classList.toggle('is-color', show);
    field.classList.toggle('is-paused', show);
  });
  document.addEventListener('pointerdown', event => {
    if (field.contains(event.target)) return;
    field.querySelector('.is-color')?.classList.remove('is-color');
    field.classList.remove('is-paused');
  });
  ui.observeEntrance([field], () => track.classList.add('is-looping'));
}
setupMarquee();
setupSkills(ui);

const work = document.querySelector('.work-sec');
const narrow = matchMedia('(max-width: 760px)');
const reel = work.querySelector('.work-reel');
const projectButtons = [...reel.querySelectorAll('button')];
const categoryButtons = [...work.querySelectorAll('[data-category]')];
const categoryLabel = work.querySelector('[data-project-category]');
const titleLabel = work.querySelector('[data-project-name]');
const description = work.querySelector('.work-copy');
const dialog = document.querySelector('.project-dialog');
const panel = dialog.querySelector('.project-panel');
const closeButton = dialog.querySelector('.close-work');
ui.decorateLabel(closeButton.querySelector('.close-label'));
const fontsReady = document.fonts.ready;

let trigger;
let items = projects;
let index = 0;
let lastFocus;
let closing = false;
let closeTimer;
let memory = '';
let navigationTarget = null;
const viewport = () => Math.min(window.innerWidth, 1920);

function neighbor(offset) {
  return items[(index + offset + items.length) % items.length];
}

function render({ direction = 0, animate = false } = {}) {
  const current = neighbor(0);
  const slides = [-1, 0, 1].map(neighbor);
  for (let i = 0; i < projectButtons.length; i++) {
    const button = projectButtons[i];
    const image = button.firstElementChild;
    const project = slides[i];
    if (image.dataset.project !== project.id) {
      image.dataset.project = project.id;
      image.src = 'assets/images/work/' + project.id + '.jpg';
      image.alt = project.name;
    }
    button.setAttribute('aria-label', project.name + (i === 1 ? ' 상세 보기' : ' 선택'));
    if (animate && button.classList.contains('is-visible')) {
      image.getAnimations().forEach(animation => animation.cancel());
      image.animate([
        { transform: 'translateY(' + (direction * 13) + '%)', opacity: .38, clipPath: 'inset(9% 0)' },
        { transform: 'translateY(0)', opacity: 1, clipPath: 'inset(0)' },
      ], { duration: 380 + i * 38, easing: 'cubic-bezier(.22,.8,.24,1)' });
    }
  }
  categoryLabel.textContent = current.category;
  titleLabel.textContent = current.name;
  const lineNodes = current.lines.flatMap((line, i) => i ? [document.createElement('br'), line] : [line]);
  description.replaceChildren(...lineNodes);
  if (animate && description.classList.contains('is-visible')) {
    description.getAnimations().filter(animation => !animation.animationName).forEach(animation => animation.cancel());
    description.animate([
      { clipPath: 'inset(0 55% 0 0)', opacity: 0 },
      { clipPath: 'inset(0)', opacity: 1 }
    ], { duration: 390, easing: 'cubic-bezier(.22,.8,.24,1)' });
  }
  for (const button of categoryButtons) button.toggleAttribute('data-current-category', button.dataset.category === current.category);
  work.dataset.project = current.id;
}

function stepLength() {
  return Math.max(146, Math.min(270, viewport() * .138));
}

function setupWorkScroll() {
  trigger?.kill();
  trigger = undefined;
  if (narrow.matches || !window.ScrollTrigger) {
    work.style.removeProperty('--work-travel');
    return;
  }
  const travel = stepLength() * (projects.length - 1);
  work.style.setProperty('--work-travel', travel + 'px');
  trigger = ScrollTrigger.create({
    trigger: work,
    start: 'top top',
    end: () => '+=' + travel,
    onUpdate(self) {
      if (navigationTarget !== null) return;
      const next = Math.round(self.progress * (items.length - 1));
      if (next === index) return;
      const direction = Math.sign(next - index);
      index = next;
      render({ direction, animate: true });
    },
  });
}

function syncWorkScroll() {
  if (!trigger || scrollY < trigger.start - 18 || scrollY > trigger.end + 24) return;
  const target = trigger.start + (trigger.end - trigger.start) * index / (items.length - 1);
  navigationTarget = ui.lenis ? target : null;
  ui.scrollTo(target, {
    onComplete: () => { navigationTarget = null; }
  });
}

function selectCategory(category, move = true) {
  items = category === 'all' ? projects : projects.filter(project => project.category === category);
  index = 0;
  for (const button of categoryButtons) button.setAttribute('aria-pressed', String(button.dataset.category === category));
  render({ direction: 1, animate: true });
  if (move) syncWorkScroll();
}

function step(amount) {
  index = (index + amount + items.length) % items.length;
  render({ direction: Math.sign(amount), animate: true });
  syncWorkScroll();
}

for (const button of categoryButtons) button.addEventListener('click', () => selectCategory(button.dataset.category));
for (const button of projectButtons) {
  if (button.dataset.step) button.addEventListener('click', () => step(Number(button.dataset.step)));
  button.addEventListener('keydown', event => {
    const amount = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (!amount) return;
    event.preventDefault();
    step(amount);
  });
}
let touchStart = null;
reel.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
reel.addEventListener('touchend', event => {
  if (touchStart === null) return;
  const distance = event.changedTouches[0].clientX - touchStart;
  touchStart = null;
  if (narrow.matches && Math.abs(distance) > 42) step(distance < 0 ? 1 : -1);
}, { passive: true });

function clearScrollTarget() { navigationTarget = null; }
window.addEventListener('wheel', clearScrollTarget, { passive: true });
window.addEventListener('touchstart', clearScrollTarget, { passive: true });

document.querySelector('[data-vibe]').addEventListener('click', event => {
  event.preventDefault();
  selectCategory('Vibe', false);
  ui.navigate(work, '#vibe');
});
document.querySelector('.site-header a[href="#work"]').addEventListener('click', () => selectCategory('all', false));
if (location.hash === '#vibe') selectCategory('Vibe', false);
render();
setupWorkScroll();
narrow.addEventListener('change', setupWorkScroll);
let lastWidth = innerWidth;
window.addEventListener('resize', () => {
  if (innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  setupWorkScroll();
}, { passive: true });
fontsReady.then(() => window.ScrollTrigger?.refresh());

function openWork() {
  if (dialog.open || closing) return;
  const current = neighbor(0);
  lastFocus = document.activeElement;
  dialog.querySelector('[data-detail-type]').textContent = current.type;
  dialog.querySelector('#project-title').textContent = current.title;
  dialog.querySelector('[data-detail-summary]').textContent = current.summary;
  const contribution = dialog.querySelector('[data-detail-contribution]');
  contribution.textContent = current.contribution || '';
  contribution.parentElement.hidden = !current.contribution;
  dialog.querySelector('[data-detail-tech]').textContent = current.tech;
  const image = dialog.querySelector('.project-preview img');
  image.src = 'assets/images/work/' + current.id + '.jpg';
  image.alt = current.name + ' 프로젝트 화면';
  dialog.querySelector('.project-actions').replaceChildren(...current.links.map(([label, href], i) => {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.className = 'clip-button' + (label === 'Process' && i ? ' is-outline' : '');
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    ui.decorateLabel(link);
    link.addEventListener('click', () => ui.cue('select'));
    return link;
  }));
  dialog.showModal();
  memory = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  ui.lenis?.stop();
  requestAnimationFrame(() => {
    if (closing || !dialog.open) return;
    dialog.classList.add('is-open');
    closeButton.focus({ preventScroll: true });
    ui.cue('drawer');
  });
}

function finishClose() {
  if (!closing) return;
  clearTimeout(closeTimer);
  closing = false;
  dialog.close();
  document.documentElement.style.overflow = memory;
  ui.lenis?.start();
  lastFocus?.focus({ preventScroll: true });
}

function closeWork() {
  if (!dialog.open || closing) return;
  closing = true;
  dialog.classList.remove('is-open');
  ui.cue('close');
  closeTimer = setTimeout(finishClose, 730);
}

projectButtons[1].addEventListener('click', openWork);
closeButton.addEventListener('click', closeWork);
dialog.addEventListener('click', event => { if (!panel.contains(event.target)) closeWork(); });
dialog.addEventListener('cancel', event => { event.preventDefault(); closeWork(); });
panel.addEventListener('transitionend', event => {
  if (event.target === panel && event.propertyName === 'transform' && closing) finishClose();
});
