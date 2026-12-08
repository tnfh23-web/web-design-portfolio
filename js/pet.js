const sectionMessages = {
  home: '반가워요. 저는 수로의 픽셀봇이에요.',
  slogan: '이 격자를 따라가면 수로님 소개가 나와요.',
  about: '수로님은 화면 속 작은 디테일도 그냥 지나치지 않아요.',
  work: '프로젝트 썸네일을 누르면 오른쪽에서 상세 화면이 열려요.',
  skills: '떨어진 태그는 잡아서 던져볼 수 있어요.',
  contact: '끝까지 와주셨네요. 같이 걸어서 좋았어요.',
};

export function setupPet(reducedMotion) {
  const pet = document.querySelector('.portfolio-pet');
  const button = pet.querySelector('.pet-button');
  const bubble = pet.querySelector('.pet-bubble');
  const announcement = pet.querySelector('[role="status"]');
  const sprite = pet.querySelector('.pet-sprite');
  const sections = [...document.querySelector('main').children];
  let offset = 0;
  let walk;
  let walkTimer;
  let speechTimer;
  let pointing = false;
  let drag;
  let dragged = false;
  let lastSection;
  let greeted = false;
  const workGuide = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || document.querySelector('.project-dialog').open) return;
    workGuide.disconnect();
    greeted = true;
    stopWalking();
    showSpeech(sectionMessages.work, 5800);
  }, { rootMargin: '-50% 0px -49%' });

  function range() {
    return Math.min(340, innerWidth * .26);
  }

  function setOffset(value) {
    offset = Math.max(-range(), Math.min(0, value));
    pet.style.setProperty('--pet-offset', offset + 'px');
  }

  function stopWalking() {
    clearTimeout(walkTimer);
    if (!walk) return;
    const transform = getComputedStyle(pet).transform;
    setOffset(new DOMMatrixReadOnly(transform).m41);
    walk.cancel();
    walk = undefined;
    pet.classList.remove('is-walking');
  }

  function scheduleWalk(delay = 6500) {
    clearTimeout(walkTimer);
    if (reducedMotion.matches || document.hidden || pointing || drag || !bubble.hidden || button.matches(':focus-visible')) return;
    walkTimer = setTimeout(() => {
      const start = offset;
      const goal = start < -range() / 2 ? 0 : -range();
      const duration = Math.max(650, Math.abs(goal - start) * 9);
      setOffset(goal);
      sprite.style.setProperty('--pet-look', goal < start ? '-2px' : '2px');
      pet.classList.add('is-walking');
      walk = pet.animate(
        [{ transform: `translateX(${start}px)` }, { transform: `translateX(${goal}px)` }],
        { duration, easing: 'cubic-bezier(.38,.12,.62,.88)' },
      );
      walk.onfinish = () => {
        walk = undefined;
        pet.classList.remove('is-walking');
        sprite.style.removeProperty('--pet-look');
        if (!greeted) {
          greeted = true;
          showSpeech('앗, 새 손님이다.', 3200);
        } else {
          scheduleWalk();
        }
      };
    }, delay);
  }

  function hideSpeech() {
    clearTimeout(speechTimer);
    bubble.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    announcement.textContent = '';
    scheduleWalk();
  }

  function speak() {
    stopWalking();
    greeted = true;
    const marker = innerHeight * .56;
    const current = sections.find(section => {
      const rect = section.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    const key = pet.classList.contains('is-at-contact') ? 'contact'
      : current?.id || (current?.classList.contains('about-intro') ? 'slogan' : 'skills');
    const canFollowUp = key !== 'work' && key === lastSection && bubble.textContent === sectionMessages[key];
    const message = canFollowUp ? '여기 있어요. 또 말 걸어주세요.' : sectionMessages[key];
    if (key === 'work') workGuide.disconnect();
    lastSection = key;
    showSpeech(message, 5800);
    announcement.textContent = message;
  }

  function showSpeech(message, duration) {
    bubble.textContent = message;
    bubble.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(hideSpeech, duration);
  }

  button.addEventListener('click', event => {
    if (dragged && event.detail) return;
    speak();
  });
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    pointing = true;
    stopWalking();
  });
  button.addEventListener('pointerleave', () => {
    pointing = false;
    sprite.style.removeProperty('--pet-look');
    scheduleWalk();
  });
  button.addEventListener('focus', stopWalking);
  button.addEventListener('blur', () => scheduleWalk());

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
        hideSpeech();
      }
      if (dragged) setOffset(drag.start + delta);
      return;
    }
    if (event.pointerType === 'mouse') {
      const rect = button.getBoundingClientRect();
      const look = (event.clientX - rect.left) / rect.width > .5 ? 2 : -2;
      sprite.style.setProperty('--pet-look', look + 'px');
    }
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    scheduleWalk();
  }
  button.addEventListener('pointerup', release);
  button.addEventListener('lostpointercapture', release);
  document.addEventListener('pointerdown', event => {
    if (!bubble.hidden && !pet.contains(event.target)) hideSpeech();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bubble.hidden) hideSpeech();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopWalking();
    else scheduleWalk();
  });
  reducedMotion.addEventListener('change', () => {
    stopWalking();
    scheduleWalk();
  });
  window.addEventListener('resize', () => {
    stopWalking();
    setOffset(offset);
    scheduleWalk();
  });

  const avoidControls = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      pet.classList.toggle(target.id === 'work' ? 'is-at-work' : 'is-at-contact', isIntersecting);
    }
  }, { rootMargin: '-65% 0px 0px' });
  avoidControls.observe(document.querySelector('#work'));
  avoidControls.observe(document.querySelector('.contact-foot'));
  workGuide.observe(document.querySelector('.work-stage'));

  pet.hidden = false;
  scheduleWalk(2300);
}
