export function setupOpening(ui, startPet) {
  const opening = document.querySelector('.opening');
  if (!opening.open) {
    ui.setupEntrances();
    startPet();
    return;
  }

  const avatar = opening.querySelector('.opening-avatar');
  const sprite = avatar.querySelector('.pet-sprite');
  const startButton = opening.querySelector('.opening-start');
  const percent = opening.querySelector('.opening-percent');
  const percentText = percent.firstChild;
  const blocks = [...opening.querySelectorAll('.opening-blocks i')];
  const pet = document.querySelector('.portfolio-pet');
  const petSprite = pet.querySelector('.pet-sprite');
  const posters = document.querySelector('.artwork-set').querySelectorAll('img:not(.art-color)');
  const assets = [document.fonts.ready, ...Array.from(posters, poster => poster.decode())];
  const countDuration = 2750;
  const assetDeadline = 4400;
  const completionHold = 750;
  const firstFrame = performance.now();
  let ready = 0;
  let step = -1;
  let completeAt;
  let frame;
  let flight;

  for (const asset of assets) asset.then(markReady, markReady);

  function markReady() {
    ready++;
  }

  function showStep(next) {
    if (next === step) return;
    step = next;
    opening.dataset.step = step;
    blocks.forEach((block, index) => block.classList.toggle('is-active', index < step));
  }

  function alignDestination() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    ui.lenis?.resize();
    ui.scrollTo(target, { immediate: true, force: true });
  }

  function finish() {
    cancelAnimationFrame(frame);
    ui.reducedMotion.removeEventListener('change', reduce);
    flight?.cancel();
    if (!opening.classList.contains('is-opening')) {
      alignDestination();
      ui.setupEntrances();
    }
    startPet();
  }

  function reduce() {
    if (ui.reducedMotion.matches) opening.close();
  }

  function reveal(skip = false) {
    if (!opening.open || opening.classList.contains('is-opening')) return;
    cancelAnimationFrame(frame);
    alignDestination();
    ui.setupEntrances();
    pet.hidden = false;
    const from = sprite.getBoundingClientRect();
    const to = petSprite.getBoundingClientRect();
    const dx = (to.left + to.right - from.left - from.right) / 2;
    const dy = (to.top + to.bottom - from.top - from.bottom) / 2;
    const scale = to.width / from.width;
    const duration = skip ? 500 : 960;
    opening.style.setProperty('--shutter-duration', `${duration}ms`);
    opening.classList.add('is-opening');
    startButton.disabled = true;
    flight = avatar.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
    ], { duration, easing: 'cubic-bezier(.55,.04,.26,1)', fill: 'forwards' });
    flight.onfinish = () => opening.close();
  }

  function tick(now) {
    if (!opening.open) return;
    const elapsed = Math.max(0, now - firstFrame);
    const assetProgress = elapsed >= assetDeadline ? 1 : ready / assets.length;
    const progress = Math.min(elapsed / countDuration, assetProgress, 1);
    const value = Math.floor(progress * 100);
    const label = `${value}%`;
    if (percentText.data !== label) {
      percentText.data = label;
      percent.setAttribute('aria-valuenow', value);
    }
    showStep(Math.floor(progress * blocks.length));
    if (progress === 1) completeAt ??= now;
    if (completeAt !== undefined && now - completeAt >= completionHold) reveal();
    else frame = requestAnimationFrame(tick);
  }

  opening.addEventListener('close', finish, { once: true });
  opening.addEventListener('submit', event => {
    event.preventDefault();
    reveal(true);
  });
  opening.addEventListener('cancel', event => {
    event.preventDefault();
    reveal(true);
  });
  ui.reducedMotion.addEventListener('change', reduce);
  frame = requestAnimationFrame(tick);
}
