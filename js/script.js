import { posters, projects } from './projects.js';
import { setupSkills } from './skills.js';
import { setupAboutIntro } from './about-intro.js';
import { setupPet } from './pet.js';
import { setupOpening } from './opening.js';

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
  const viewport = field.querySelector('.artwork-viewport');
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
  repeatMarquee(viewport, track, 33, copy => {
    for (const item of copy.querySelectorAll('[data-reveal]')) {
      item.removeAttribute('data-reveal');
      item.removeAttribute('data-delay');
      item.classList.remove('is-visible', 'is-past');
    }
    for (const button of copy.querySelectorAll('button')) button.tabIndex = -1;
  });
  viewport.addEventListener('click', event => {
    const button = event.target.closest('[data-poster]');
    if (!button) return;
    const id = button.dataset.poster;
    openDetails(posters[id], button, id);
  });
  viewport.addEventListener('focusin', ({ target: button }) => {
    if (!button.matches('[data-poster]:focus-visible')) return;
    const visible = viewport.getBoundingClientRect();
    const tile = button.getBoundingClientRect();
    if (tile.left >= visible.left && tile.right <= visible.right) return;
    const marquee = track.getAnimations().find(animation => animation.animationName === 'marquee');
    if (!marquee) return;
    // Focus moves through the original set even while a copy is on screen.
    const offset = tile.left - track.getBoundingClientRect().left;
    const distance = Math.max(0, offset - (visible.width - tile.width) / 2);
    marquee.currentTime = distance / (track.offsetWidth / 2) * marquee.effect.getTiming().duration;
  });
  ui.observeEntrance([field], () => track.classList.add('is-looping'));
}
repeatMarquee(document.querySelector('.principles'), document.querySelector('.principles-track'), 19);
setupArtworkMarquee();
setupAboutIntro(gsap);
setupSkills(ui);

const work = document.querySelector('.work-sec');
const stage = work.querySelector('.work-stage');
const reel = work.querySelector('.work-reel');
const rail = work.querySelector('.work-rail');
const focusFrame = work.querySelector('.work-focus');
const mobileWork = matchMedia('(max-width: 760px)');
const previousProject = work.querySelector('[data-work-prev]');
const nextProject = work.querySelector('[data-work-next]');
const slidePosition = work.querySelector('.work-position');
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

const entries = projects.map(project => {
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
  const details = document.createElement('span');
  details.className = 'work-details';
  details.textContent = '[ 상세 보기 ]';
  details.setAttribute('aria-hidden', 'true');
  button.append(image, details);
  button.addEventListener('click', () => openDetails(project, button));
  return { project, button };
});
const categories = new Map([['all', entries]]);
for (const entry of entries) {
  const category = entry.project.category;
  if (!categories.has(category)) categories.set(category, []);
  categories.get(category).push(entry);
}
let category = location.hash === '#vibe' ? 'Vibe' : 'all';
let visibleEntries = categories.get(category);
rail.replaceChildren(...visibleEntries.map(entry => entry.button));

let trigger;
let stride = 0;
let index = -1;
let shown;
let workMotion;
let stopWatchingWork;
let lastFocus;
let closing = false;
let panelTimer;
let memory = '';

function showProject(next) {
  for (const line of description.children) ui.finishDecode(line);
  if (next === shown) return;
  shown?.button.classList.remove('work-reveal');
  shown = next;
  const { project, button } = next;
  button.classList.add('work-reveal');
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
  if (first) gsap.set([...labels, description], { opacity: 0 });
  else workMotion.to([...labels, description], { opacity: 0, duration: .14, ease: 'power1.out' }, 0);

  workMotion.call(() => showProject(next), [], openAt);
  if (!mobileWork.matches) {
    if (first) {
      stage.classList.add('work-intro');
      gsap.set(stage, { '--work-door': 0 });
    } else {
      workMotion.to(stage, { '--work-door': .94, duration: openAt, ease: 'sine.inOut' }, 0);
    }
    workMotion.to(stage, {
      '--work-door': 1,
      duration: first ? .66 : .36,
      ease: first ? 'power2.out' : 'sine.out',
      onComplete: () => stage.classList.remove('work-intro'),
    }, openAt);
  }
  workMotion.to(labels, { opacity: 1, duration: .29, ease: 'power2.out' }, copyAt)
    .call(() => ui.decodeLines(description, { duration: first ? 850 : 680 }), [], copyAt + .07)
    .to(description, { opacity: 1, duration: .18, ease: 'power1.out' }, copyAt + .07);
}

function clearCurrent() {
  const button = visibleEntries[index]?.button;
  if (!button) return;
  button.classList.remove('work-current');
  button.tabIndex = -1;
  button.removeAttribute('aria-current');
}

function selectProject(next) {
  if (next === index) return;
  clearCurrent();
  index = next;
  const entry = visibleEntries[index];
  entry.button.classList.add('work-current');
  entry.button.tabIndex = 0;
  entry.button.setAttribute('aria-current', 'true');
  work.dataset.project = entry.project.id;
  slidePosition.textContent = `${String(index + 1).padStart(2, '0')} / ${String(visibleEntries.length).padStart(2, '0')}`;
  previousProject.disabled = index === 0;
  nextProject.disabled = index === visibleEntries.length - 1;
  if (stage.classList.contains('work-started')) revealProject(entry);
  else showProject(entry);
}

function paintReel(distance) {
  if (!stride || dialog.open) return;
  const progress = Math.max(0, Math.min(visibleEntries.length - 1, distance / stride));
  rail.style.transform = `translate3d(0,${-progress * stride}px,0)`;
  selectProject(Math.round(progress));
}

function updateTravel() {
  work.style.setProperty('--work-travel', (visibleEntries.length - 1) * stride + 'px');
}

function measure() {
  if (mobileWork.matches) return;
  const first = visibleEntries[0].button;
  const next = first.getBoundingClientRect().height + parseFloat(getComputedStyle(rail).rowGap);
  if (!next || Math.abs(stride - next) < .01 && trigger) return;
  stride = next;
  updateTravel();
  paintReel(trigger ? trigger.scroll() - trigger.start : 0);
  if (trigger) ScrollTrigger.refresh();
}
function slideLeft(next) {
  return visibleEntries[next].button.offsetLeft - visibleEntries[0].button.offsetLeft;
}

function positionSlide(next) {
  reel.scrollLeft = slideLeft(next);
  selectProject(next);
}

function configureWorkReel() {
  if (mobileWork.matches) {
    trigger?.kill();
    trigger = undefined;
    rail.style.removeProperty('transform');
    work.style.removeProperty('--work-travel');
    positionSlide(Math.max(0, index));
    return;
  }

  reel.scrollLeft = 0;
  measure();
  trigger = ScrollTrigger.create({
    trigger: work,
    start: 'top top',
    end: () => '+=' + (visibleEntries.length - 1) * stride,
    snap: {
      snapTo: progress => {
        const steps = visibleEntries.length - 1;
        return steps && !ui.reducedMotion.matches ? Math.round(progress * steps) / steps : progress;
      },
      directional: false,
      inertia: false,
      delay: .14,
      duration: { min: .18, max: .38 },
      ease: 'power2.out',
    },
    onUpdate(self) { paintReel(self.scroll() - self.start); },
    onRefresh(self) { paintReel(self.scroll() - self.start); },
  });
}

function watchWorkEntrance() {
  stopWatchingWork?.();
  if (stage.classList.contains('work-started')) return;
  const opening = mobileWork.matches && document.querySelector('.opening[open]');
  if (opening) {
    opening.addEventListener('close', watchWorkEntrance, { once: true });
    return;
  }
  const anchor = mobileWork.matches ? titleLabel.parentElement : focusFrame;
  stopWatchingWork = ui.observeEntrance([anchor], (_, passed) => {
    if (!passed) revealProject(visibleEntries[index], true);
    stage.classList.add('work-started');
  });
}

configureWorkReel();
watchWorkEntrance();
mobileWork.addEventListener('change', () => {
  configureWorkReel();
  watchWorkEntrance();
  ui.lenis?.resize();
  ScrollTrigger.refresh();
});
reel.addEventListener('scroll', () => {
  if (!mobileWork.matches || dialog.open || visibleEntries.length < 2) return;
  const step = slideLeft(1);
  if (step > 0) selectProject(Math.max(0, Math.min(visibleEntries.length - 1, Math.round(reel.scrollLeft / step))));
}, { passive: true });
const reelSize = new ResizeObserver(measure);
reelSize.observe(stage);
reelSize.observe(rail);
ui.reducedMotion.addEventListener('change', () => {
  if (ui.reducedMotion.matches && stage.classList.contains('work-started')) revealProject(visibleEntries[index]);
});

function goToProject(next, focus = false) {
  const target = Math.max(0, Math.min(visibleEntries.length - 1, next));
  const button = visibleEntries[target].button;
  if (mobileWork.matches) {
    if (focus || ui.reducedMotion.matches) positionSlide(target);
    else reel.scrollTo({ left: slideLeft(target), behavior: 'smooth' });
    if (focus) button.focus({ preventScroll: true });
    return;
  }
  const y = trigger.start + target * stride;
  trigger.getTween(true)?.kill?.();
  ui.scrollTo(y, {
    onComplete: () => {
      if (focus && button.isConnected) button.focus({ preventScroll: true });
    }
  });
  if (focus && !ui.lenis) button.focus({ preventScroll: true });
}

function countOnEntrance(event) {
  const button = event.currentTarget;
  if (event.target !== button || event.animationName !== 'line-in') return;
  button.removeEventListener('animationstart', countOnEntrance);
  if (!gsap || ui.reducedMotion.matches) return;

  const number = button.querySelector('sup');
  const total = categories.get(button.dataset.category).length;
  const counter = { value: 0 };
  number.textContent = '[0]';
  gsap.to(counter, {
    value: total, duration: 1, ease: 'power1.out', snap: { value: 1 },
    onUpdate: () => {
      const value = `[${counter.value}]`;
      if (number.textContent !== value) number.textContent = value;
    },
  });
}

function selectCategory(next) {
  if (category === next) return;
  // Rewind within the pinned section before shortening it, so the viewport stays on WORK.
  if (trigger) {
    trigger.getTween(true)?.kill?.();
    if (trigger.scroll() > trigger.start) ui.scrollTo(trigger.start, { immediate: true, force: true });
  }
  clearCurrent();
  index = -1;
  category = next;
  visibleEntries = categories.get(next);
  rail.replaceChildren(...visibleEntries.map(entry => entry.button));
  if (mobileWork.matches) positionSlide(0);
  else {
    updateTravel();
    paintReel(0);
  }
  ui.lenis?.resize();
  ScrollTrigger.refresh();
  for (const button of categoryButtons) {
    const active = button.dataset.category === next;
    button.setAttribute('aria-pressed', String(active));
  }
}

for (const button of categoryButtons) {
  const label = button.querySelector('span');
  const total = categories.get(button.dataset.category).length;
  button.setAttribute('aria-label', `${label.textContent} ${total}개`);
  const number = button.querySelector('sup');
  number.textContent = `[${total}]`;
  number.setAttribute('aria-hidden', 'true');
  button.setAttribute('aria-pressed', String(button.dataset.category === category));
  ui.decorateLabel(label);
  button.addEventListener('animationstart', countOnEntrance);
  button.addEventListener('click', () => selectCategory(button.dataset.category));
}
previousProject.addEventListener('click', () => goToProject(index - 1));
nextProject.addEventListener('click', () => goToProject(index + 1));

rail.addEventListener('keydown', event => {
  if (mobileWork.matches && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) return;
  const amount = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
  if (!amount) return;
  event.preventDefault();
  goToProject(index + amount, true);
});

function centerDetailProject(button) {
  const projectIndex = visibleEntries.findIndex(entry => entry.button === button);
  if (projectIndex < 0) return;
  if (mobileWork.matches) {
    positionSlide(projectIndex);
    return;
  }
  trigger.getTween(true)?.kill?.();
  ui.lenis?.resize();
  const position = Math.round(trigger.start + projectIndex * stride);
  if (window.scrollY !== position) ui.scrollTo(position, { immediate: true, force: true });
  paintReel(window.scrollY - trigger.start);
}

function openDetails(current, button, posterId) {
  if (dialog.open || closing) return;
  lastFocus = button;
  if (!posterId) centerDetailProject(button);
  dialog.classList.toggle('is-poster', Boolean(posterId));
  detailType.textContent = current.type;
  dialog.querySelector('#project-title').textContent = current.title;
  dialog.querySelector('[data-detail-summary]').replaceChildren(...current.summary.map((text, i) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    paragraph.style.setProperty('--reveal-delay', `${450 + i * 130}ms`);
    return paragraph;
  }));
  const contribution = dialog.querySelector('[data-detail-contribution]');
  contribution.textContent = current.contribution || '';
  contribution.parentElement.hidden = !current.contribution;
  const tech = dialog.querySelector('[data-detail-tech]');
  tech.parentElement.hidden = !current.tech;
  const tools = (current.tech?.split(' / ') ?? []).map(name => {
    const token = document.createElement('span');
    token.className = 'tech-token';
    token.textContent = name;
    return token;
  });
  tech.replaceChildren(...tools.flatMap((token, i) => i ? [' / ', token] : [token]));
  const image = dialog.querySelector('.project-preview img');
  image.width = posterId ? 480 : 616;
  image.height = posterId ? 480 : 301;
  image.src = posterId ? button.querySelector('.art-color').src : 'assets/images/work/' + current.id + '.jpg';
  image.alt = current.alt ?? current.name + ' 프로젝트 화면';
  const actions = dialog.querySelector('.project-actions');
  const links = current.links ?? [];
  actions.hidden = !links.length;
  actions.replaceChildren(...links.map(([label, href], i) => {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.className = 'clip-button' + (label === 'Process' && i ? ' is-outline' : '');
    link.style.setProperty('--reveal-delay', `${970 + i * 90}ms`);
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
  if (!duration) {
    callback();
    return;
  }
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
  if (lastFocus.hasAttribute('data-open-work')) centerDetailProject(lastFocus);
  const returnTo = lastFocus.isConnected ? lastFocus : document.querySelector(
    `.artwork-set:not([aria-hidden]) [data-poster="${lastFocus.dataset.poster}"]`
  );
  returnTo?.focus({ preventScroll: true });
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

setupOpening(ui, () => setupPet(ui.reducedMotion));
