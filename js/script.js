import { projects } from './projects.js';
import { setupSkills } from './skills.js';
import { setupAboutIntro } from './about-intro.js';
import { setupPet } from './pet.js';

const ui = window.PortfolioUI;
const { gsap } = window;

function repeatMarquee(field, track, duration, prepareCopy = () => {}) {
  const originals = track.firstElementChild;
  const makeCopy = () => {
    const copy = originals.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    prepareCopy(copy);
    return copy;
  };
  const first = document.createElement('div');
  const second = document.createElement('div');
  first.className = second.className = 'marquee-group';
  first.append(originals);
  track.replaceChildren(first, second);
  let repetitions = 0;
  function fillTrack() {
    const sets = Math.max(1, Math.ceil(field.getBoundingClientRect().width / originals.getBoundingClientRect().width));
    if (!Number.isFinite(sets) || sets === repetitions) return;
    const animation = track.getAnimations().find(animation => animation.animationName === 'marquee');
    repetitions = sets;
    first.replaceChildren(originals, ...Array.from({ length: sets - 1 }, makeCopy));
    second.replaceChildren(...Array.from({ length: sets }, makeCopy));
    track.style.setProperty('--marquee-cycle', (duration * sets) + 's');
    // Each set is identical, so keep the current phase inside one set on resize.
    if (animation?.currentTime != null) animation.currentTime %= duration * 1000;
  }
  fillTrack();
  const marqueeSize = new ResizeObserver(fillTrack);
  marqueeSize.observe(field);
  marqueeSize.observe(originals);
}

function setupArtworkMarquee() {
  const field = document.querySelector('.artwork');
  const track = field.querySelector('.artwork-track');
  const hero = field.closest('.hero-sec');
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle(target === hero ? 'hero-offscreen' : 'is-offscreen', !isIntersecting);
      }
    });
    visibility.observe(hero);
    visibility.observe(field);
  }
  repeatMarquee(field, track, 33, copy => {
    for (const item of copy.querySelectorAll('[data-reveal]')) {
      item.removeAttribute('data-reveal');
      item.removeAttribute('data-delay');
      item.classList.remove('is-visible', 'is-past');
    }
    for (const button of copy.querySelectorAll('button')) button.tabIndex = -1;
  });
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
repeatMarquee(document.querySelector('.principles'), document.querySelector('.principles-track'), 19);
setupArtworkMarquee();
setupAboutIntro(gsap);
setupPet(ui.reducedMotion);
setupSkills(ui);

const work = document.querySelector('.work-sec');
const stage = work.querySelector('.work-stage');
const rail = work.querySelector('.work-rail');
const focusFrame = work.querySelector('.work-focus');
const categoryButtons = [...work.querySelectorAll('[data-category]')];
const categoryLabel = work.querySelector('[data-project-category]');
const titleLabel = work.querySelector('[data-project-name]');
const description = work.querySelector('.work-copy');
const labels = [categoryLabel, titleLabel];
const dialog = document.querySelector('.project-dialog');
const panel = dialog.querySelector('.project-panel');
const panelContent = dialog.querySelector('.project-panel-scroll');
const detailType = dialog.querySelector('[data-detail-type]');
const closeButton = dialog.querySelector('.close-work');
ui.decorateLabel(closeButton.querySelector('.close-label'));

const cards = projects.map(project => {
  const button = document.createElement('button');
  button.className = 'work-thumb';
  button.type = 'button';
  button.dataset.openWork = project.id;
  button.setAttribute('aria-label', project.name + ' 상세 보기');
  button.setAttribute('aria-haspopup', 'dialog');
  button.tabIndex = -1;

  const image = document.createElement('img');
  image.width = 296;
  image.height = 166;
  image.src = 'assets/images/work/' + project.id + '.jpg';
  image.alt = '';
  image.decoding = 'async';
  button.append(image);
  button.addEventListener('click', () => openWork(project, button));
  return button;
});
rail.append(...cards);
ui.setupEntrances();

let trigger;
let stride = 0;
let index = -1;
let shown = -1;
let workMotion;
let lastFocus;
let closing = false;
let panelTimer;
let memory = '';
let workScroll = 0;

function showProject(next) {
  for (const line of description.children) ui.finishDecode(line);
  if (next === shown) return;
  cards[shown]?.classList.remove('work-reveal');
  shown = next;
  const project = projects[next];
  cards[next].classList.add('work-reveal');
  categoryLabel.textContent = project.category;
  titleLabel.textContent = project.name;
  description.replaceChildren(...project.lines.map(line => {
    const text = document.createElement('span');
    text.className = 'scan-line';
    text.textContent = line;
    return text;
  }));
}

function revealProject(next, first = false) {
  workMotion?.kill();
  if (stage.classList.contains('work-intro')) {
    stage.classList.remove('work-intro');
    gsap.set(stage, { '--work-door': 1 });
  }
  if (!gsap || ui.reducedMotion.matches) {
    showProject(next);
    gsap?.set(stage, { '--work-door': 1 });
    gsap?.set([...labels, description], { clearProps: 'opacity' });
    return;
  }

  const openAt = first ? .12 : .20;
  const copyAt = openAt + (first ? .40 : .13);
  workMotion = gsap.timeline();
  if (first) {
    stage.classList.add('work-intro');
    gsap.set(stage, { '--work-door': 0 });
    gsap.set([...labels, description], { opacity: 0 });
  } else {
    workMotion.to(stage, { '--work-door': .94, duration: openAt, ease: 'sine.inOut' }, 0);
    workMotion.to([...labels, description], { opacity: 0, duration: .14, ease: 'power1.out' }, 0);
  }

  workMotion.call(() => showProject(next), [], openAt)
    .to(stage, {
      '--work-door': 1,
      duration: first ? .66 : .36,
      ease: first ? 'power2.out' : 'sine.out',
      onComplete: () => stage.classList.remove('work-intro'),
    }, openAt)
    .to(labels, { opacity: 1, duration: .29, ease: 'power2.out' }, copyAt)
    .call(() => ui.decodeLines(description, { duration: first ? 850 : 680 }), [], copyAt + .07)
    .to(description, { opacity: 1, duration: .18, ease: 'power1.out' }, copyAt + .07);
}

function selectProject(next) {
  if (next === index) return;
  if (index >= 0) {
    cards[index].classList.remove('work-current');
    cards[index].tabIndex = -1;
    cards[index].removeAttribute('aria-current');
  }
  index = next;
  const project = projects[index];
  const current = cards[index];
  current.classList.add('work-current');
  current.tabIndex = 0;
  current.setAttribute('aria-current', 'true');
  for (const button of categoryButtons) {
    const active = button.dataset.category === project.category;
    button.toggleAttribute('data-current-category', active);
    button.setAttribute('aria-pressed', String(active || button.dataset.category === 'all' && index === 0));
  }
  work.dataset.project = project.id;
  if (stage.classList.contains('work-started')) revealProject(next);
  else showProject(next);
}

function paintReel(distance) {
  if (!stride || dialog.open) return;
  const progress = Math.max(0, Math.min(projects.length - 1, distance / stride));
  rail.style.transform = `translate3d(0,${-progress * stride}px,0)`;
  selectProject(Math.round(progress));
}

function measure() {
  const next = cards[1].getBoundingClientRect().top - cards[0].getBoundingClientRect().top;
  if (!next || Math.abs(stride - next) < .01 && trigger) return;
  stride = next;
  work.style.setProperty('--work-travel', (projects.length - 1) * stride + 'px');
  paintReel(trigger ? trigger.scroll() - trigger.start : 0);
  if (trigger) ScrollTrigger.refresh();
}
measure();
trigger = ScrollTrigger.create({
  trigger: work,
  start: 'top top',
  end: () => '+=' + (projects.length - 1) * stride,
  onUpdate(self) { paintReel(self.scroll() - self.start); },
  onRefresh(self) { paintReel(self.scroll() - self.start); },
});
const reelSize = new ResizeObserver(measure);
reelSize.observe(stage);
reelSize.observe(rail);
ui.observeEntrance([focusFrame], (_, passed) => {
  if (!passed) revealProject(index, true);
  stage.classList.add('work-started');
});
ui.reducedMotion.addEventListener('change', () => {
  if (ui.reducedMotion.matches && stage.classList.contains('work-started')) revealProject(index);
});

function goToProject(next, focus = false) {
  const target = Math.max(0, Math.min(projects.length - 1, next));
  const y = trigger.start + target * stride;
  ui.scrollTo(y, {
    onComplete: () => {
      if (focus) cards[target].focus({ preventScroll: true });
    }
  });
  if (focus && !ui.lenis) cards[target].focus({ preventScroll: true });
}

for (const button of categoryButtons) {
  ui.decorateLabel(button.querySelector('span'));
  button.addEventListener('click', () => {
    const next = projects.findIndex(project => project.category === button.dataset.category);
    goToProject(Math.max(0, next));
  });
}
rail.addEventListener('keydown', event => {
  const amount = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
  if (!amount) return;
  event.preventDefault();
  goToProject(index + amount, true);
});

document.querySelector('[data-vibe]').addEventListener('click', event => {
  event.preventDefault();
  if (location.hash !== '#vibe') history.pushState(null, '', '#vibe');
  goToProject(projects.findIndex(project => project.category === 'Vibe'));
});
if (location.hash === '#vibe') {
  document.fonts.ready.then(() => goToProject(projects.findIndex(project => project.category === 'Vibe')));
}

function openWork(current, button) {
  if (dialog.open || closing) return;
  lastFocus = button;
  workScroll = window.scrollY;
  detailType.textContent = current.type;
  dialog.querySelector('#project-title').textContent = current.title;
  dialog.querySelector('[data-detail-summary]').textContent = current.summary;
  const contribution = dialog.querySelector('[data-detail-contribution]');
  contribution.textContent = current.contribution || '';
  contribution.parentElement.hidden = !current.contribution;
  const tools = current.tech.split(' / ').map(name => {
    const token = document.createElement('span');
    token.className = 'tech-token';
    token.textContent = name;
    return token;
  });
  dialog.querySelector('[data-detail-tech]').replaceChildren(...tools.flatMap((token, i) => i ? [' / ', token] : [token]));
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
    return link;
  }));
  memory = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  ui.lenis?.stop();
  dialog.showModal();
  panelContent.scrollTop = 0;
  // Resolve the off-screen position before starting the transform transition.
  panel.getBoundingClientRect();
  requestAnimationFrame(() => {
    if (closing || !dialog.open) return;
    dialog.classList.add('is-open');
    closeButton.focus({ preventScroll: true });
    waitForPanel(finishOpen);
  });
}

function waitForPanel(callback) {
  clearTimeout(panelTimer);
  const duration = parseFloat(getComputedStyle(panel).transitionDuration) * 1000;
  panelTimer = setTimeout(callback, duration + 80);
}

function finishOpen() {
  if (!dialog.open || closing || dialog.classList.contains('is-ready')) return;
  clearTimeout(panelTimer);
  dialog.classList.add('is-ready');
  ui.playPanelIntro(dialog);
}

function finishClose() {
  if (!closing) return;
  clearTimeout(panelTimer);
  closing = false;
  dialog.classList.remove('is-ready');
  dialog.close();
  document.documentElement.style.overflow = memory;
  ui.lenis?.start();
  if (window.scrollY !== workScroll) ui.scrollTo(workScroll, { immediate: true, force: true });
  paintReel(trigger.scroll() - trigger.start);
  lastFocus?.focus({ preventScroll: true });
}

function closeWork() {
  if (!dialog.open || closing) return;
  closing = true;
  dialog.classList.remove('is-open');
  ui.finishDecode(detailType);
  ui.cue('close');
  waitForPanel(finishClose);
}

closeButton.addEventListener('click', closeWork);
dialog.addEventListener('click', event => { if (!panel.contains(event.target)) closeWork(); });
dialog.addEventListener('cancel', event => { event.preventDefault(); closeWork(); });
panel.addEventListener('transitionend', event => {
  if (event.target !== panel || event.propertyName !== 'transform') return;
  if (closing) finishClose();
  else finishOpen();
});
