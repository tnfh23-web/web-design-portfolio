const sectionMessages = {
  home: '잠깐 구경하고 가실래요?',
  slogan: '저 격자는 어디까지 이어질까요?',
  about: '수로님을 소개할 차례네요.',
  work: '프로젝트 썸네일을 누르면 오른쪽에서 상세 화면이 열려요.',
  skills: '저 태그들, 잡아서 던질 수도 있어요.',
  contact: '끝까지 같이 걸었네요.',
};
const idleMessages = ['잠깐 충전 중이에요.', '여기도 한 바퀴 돌아볼게요.', '저도 같이 구경 중이에요.'];

export function setupPet(reducedMotion) {
  const pet = document.querySelector('.portfolio-pet');
  const button = pet.querySelector('.pet-button');
  const bubble = pet.querySelector('.pet-bubble');
  const sprite = pet.querySelector('.pet-sprite');
  const dialog = document.querySelector('.project-dialog');
  const sections = [...document.querySelector('main').children];
  const visited = new Set();
  let offset = 0;
  let direction = -1;
  let walk;
  let hop;
  let timer;
  let speechTimer;
  let nextSpeech = performance.now() + 2100;
  let idleLine = 0;
  let pointing = false;
  let drag;
  let dragged = false;

  function range() {
    // Keep the same bottom track on touchscreens, with room for footer controls.
    return innerWidth <= 760 ? innerWidth * .49 : Math.max(0, innerWidth - 115);
  }

  function setOffset(value) {
    offset = Math.max(-range(), Math.min(0, value));
    pet.style.setProperty('--pet-offset', offset + 'px');
    const left = innerWidth - 76 + offset;
    pet.classList.toggle('bubble-right', left < Math.min(230, innerWidth * .52));
  }

  function stopWalking() {
    if (!walk) return;
    const transform = getComputedStyle(pet).transform;
    setOffset(new DOMMatrixReadOnly(transform).m41);
    walk.cancel();
    walk = undefined;
    pet.classList.remove('is-walking');
  }

  function currentSection() {
    if (pet.classList.contains('is-at-contact')) return 'contact';
    const marker = innerHeight * .56;
    const current = sections.find(section => {
      const rect = section.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    return current?.id || (current?.classList.contains('about-intro') ? 'slogan' : 'skills');
  }

  function finishSpeech() {
    clearTimeout(speechTimer);
    bubble.hidden = true;
    pet.classList.remove('is-speaking');
    schedule(1200);
  }

  function say(message, duration) {
    stopWalking();
    clearTimeout(timer);
    clearTimeout(speechTimer);
    bubble.textContent = message;
    bubble.hidden = false;
    pet.classList.add('is-speaking');
    nextSpeech = performance.now() + duration + 6800;
    speechTimer = setTimeout(finishSpeech, duration);
  }

  function schedule(delay) {
    clearTimeout(timer);
    if (document.hidden || !bubble.hidden) return;
    timer = setTimeout(wake, delay);
  }

  function wake() {
    if (dialog.open || drag || hop) {
      schedule(700);
      return;
    }
    if (performance.now() >= nextSpeech) {
      const section = currentSection();
      const firstVisit = !visited.has(section);
      const message = firstVisit ? sectionMessages[section] : idleMessages[idleLine++ % idleMessages.length];
      visited.add(section);
      say(message, section === 'work' && firstVisit ? 5300 : 3200);
      return;
    }
    if (reducedMotion.matches || pointing || button.matches(':focus-visible')) {
      schedule(500);
      return;
    }
    const start = offset;
    if (start > -6) direction = -1;
    else if (start < -range() + 6) direction = 1;
    const step = Math.min(206, innerWidth * .28);
    setOffset(start + direction * step);
    const duration = Math.max(420, Math.abs(offset - start) * 10);
    sprite.style.setProperty('--pet-look', direction * 2 + 'px');
    pet.classList.add('is-walking');
    walk = pet.animate([
      { transform: `translateX(${start}px)` },
      { transform: `translateX(${offset}px)` },
    ], { duration, easing: 'cubic-bezier(.34,.13,.62,.89)' });
    walk.onfinish = () => {
      walk = undefined;
      pet.classList.remove('is-walking');
      schedule(1150);
    };
  }

  button.addEventListener('click', event => {
    if (dragged && event.detail || reducedMotion.matches) return;
    stopWalking();
    hop?.cancel();
    hop = sprite.animate([
      { translate: '0 0' },
      { translate: '0 -11px', offset: .43 },
      { translate: '0 0' },
    ], { duration: 310, easing: 'ease-in-out' });
    hop.onfinish = () => {
      hop = undefined;
      schedule(550);
    };
  });
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    pointing = true;
    stopWalking();
    schedule(550);
  });
  button.addEventListener('pointerleave', () => {
    pointing = false;
    schedule(550);
  });
  button.addEventListener('focus', () => {
    stopWalking();
    schedule(550);
  });
  button.addEventListener('blur', () => schedule(550));

  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stopWalking();
    dragged = false;
    drag = { id: event.pointerId, x: event.clientX, start: offset };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) {
      const delta = event.clientX - drag.x;
      if (Math.abs(delta) > 7 && !dragged) {
        dragged = true;
        if (!bubble.hidden) finishSpeech();
      }
      if (dragged) setOffset(drag.start + delta);
      return;
    }
    if (event.pointerType !== 'mouse') return;
    const rect = button.getBoundingClientRect();
    const look = event.clientX > rect.left + rect.width / 2 ? 2 : -2;
    sprite.style.setProperty('--pet-look', look + 'px');
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    schedule(dragged ? 2200 : 550);
  }
  button.addEventListener('pointerup', release);
  button.addEventListener('lostpointercapture', release);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bubble.hidden) finishSpeech();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer);
      stopWalking();
    } else {
      schedule(700);
    }
  });
  reducedMotion.addEventListener('change', () => {
    stopWalking();
    hop?.cancel();
    hop = undefined;
    schedule(500);
  });
  window.addEventListener('resize', () => {
    stopWalking();
    setOffset(offset);
    schedule(1100);
  });

  const avoidControls = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      pet.classList.toggle(target.id === 'work' ? 'is-at-work' : 'is-at-contact', isIntersecting);
    }
  }, { rootMargin: '-65% 0px 0px' });
  avoidControls.observe(document.querySelector('#work'));
  avoidControls.observe(document.querySelector('.contact-foot'));

  const workGuide = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || dialog.open) return;
    workGuide.disconnect();
    if (visited.has('work')) return;
    visited.add('work');
    say(sectionMessages.work, 5300);
  }, { rootMargin: '-50% 0px -49%' });
  workGuide.observe(document.querySelector('.work-stage'));

  pet.hidden = false;
  schedule(960);
}
