const hints = {
  home: [
    ({ sound }) => !sound && '오른쪽 위 SOUND OFF를 눌러보세요. 배경음과 효과음이 켜져요.',
    ({ touch }) => touch
      ? '아래 흑백 이미지를 누르면 멈추면서 원래 색이 보여요.'
      : '아래 흑백 이미지에 마우스를 올리면 멈추면서 원래 색이 보여요.',
    '저를 잡고 위로 끌어보세요. 바닥보다 전망이 좋거든요.',
  ],
  slogan: [
    '스크롤을 내리면 가운데 단어들이 모였다가 격자 위로 펼쳐져요.',
    '스크롤을 반대로 돌리면 격자 위 단어들이 다시 가운데로 모여요.',
  ],
  about: [
    '사진 옆 PROJECT를 보면 수로님이 참여한 작업을 확인할 수 있어요.',
    '아래로 더 내려가면 WORK에서 실제 결과물을 볼 수 있어요.',
  ],
  work: [
    '프로젝트 썸네일을 누르면 오른쪽에서 상세 화면이 열려요.',
    'Branding 같은 분류 이름을 누르면 해당 분류의 첫 작업으로 이동해요.',
    '스크롤을 내리면 괄호 안에 다음 프로젝트가 들어와요.',
    '상세 화면에 있는 링크로 작업 사이트나 제작 과정을 볼 수 있어요.',
  ],
  skills: [
    '떨어진 태그를 잡아 움직여보세요. 휙 움직이다 놓으면 날아가요.',
    ({ touch }) => !touch && '탭 키로 태그를 선택하고 방향키로도 움직일 수 있어요.',
    '떨어진 태그끼리 부딪혀요. 다른 태그 쪽으로 던져볼래요?',
  ],
  contact: [
    '아래 TOP 버튼을 누르면 표지로 돌아가요.',
    'GitHub와 Blog 링크도 여기 있어요. 작업 코드나 기록이 궁금하면 들러보세요.',
  ],
};
const extraHints = [
  '상단 메뉴의 VIBE로 가면 리플로우와 잔상을 볼 수 있어요.',
  '위로 조금 스크롤하면 상단 메뉴가 다시 나와요.',
  'WORK에서 열어 둔 상세 화면은 Esc 키로도 닫을 수 있어요.',
];
const tapReplies = [
  '삑! 놀랐잖아요.',
  '이번엔 제가 얼마나 높이 뛰는지 봐주세요.',
  '눌러도 좋지만 저를 잡아서 옮겨볼 수도 있어요.',
];
const dragReplies = [
  '앗, 발이 바닥에서 떨어졌어요!',
  '우와, 여기서 보니까 화면이 다 보여요.',
  '저 지금 배터리 없이 날고 있어요!',
];

export function setupPet(reducedMotion) {
  const pet = document.querySelector('.portfolio-pet');
  const button = pet.querySelector('.pet-button');
  const bubble = pet.querySelector('.pet-bubble');
  const bubbleWidth = bubble.querySelector('.pet-bubble-width');
  const bubbleText = bubble.querySelector('.pet-bubble-text');
  const transcript = bubble.querySelector('.pet-bubble-transcript');
  const sprite = pet.querySelector('.pet-sprite');
  const dialog = document.querySelector('.project-dialog');
  const sound = document.querySelector('.site-header .sound');
  const work = document.getElementById('work');
  const touch = matchMedia('(hover: none)');
  const sections = [...document.querySelector('main').children];
  const hintCursors = new Map();
  let offset = 0;
  let rightmostX = 0;
  let trackWidth = 0;
  let direction = -1;
  let walk;
  let hop;
  let timer;
  let speechTimer;
  let typeTimer;
  let nextSpeech = performance.now() + 2100;
  let extraLine = 0;
  let tapLine = 0;
  let dragLine = 0;
  let pointing = false;
  let drag;
  let dragged = false;

  function measureTrack() {
    const right = parseFloat(getComputedStyle(pet).right);
    rightmostX = innerWidth - right - button.offsetWidth;
    trackWidth = Math.max(0, rightmostX - Math.max(14, right));
  }

  function setOffset(value) {
    offset = Math.max(-trackWidth, Math.min(0, value));
    pet.style.setProperty('--pet-offset', offset + 'px');
    const left = rightmostX + offset;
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

  function nextHint(section) {
    const lines = hints[section];
    let index = hintCursors.get(section) ?? 0;
    const device = { sound: sound.getAttribute('aria-pressed') === 'true', touch: touch.matches };
    while (index < lines.length) {
      const line = lines[index++];
      hintCursors.set(section, index);
      const message = typeof line === 'function' ? line(device) : line;
      if (message) return message;
    }
    return extraHints[extraLine++ % extraHints.length];
  }

  function prioritizeHint() {
    if (hintCursors.has(currentSection())) return;
    nextSpeech = Math.min(nextSpeech, performance.now() + 800);
    schedule(850);
  }

  function finishSpeech() {
    clearTimeout(speechTimer);
    clearTimeout(typeTimer);
    bubble.hidden = true;
    pet.classList.remove('is-speaking');
    schedule(1200);
  }

  function say(message, held = false) {
    stopWalking();
    clearTimeout(timer);
    clearTimeout(speechTimer);
    clearTimeout(typeTimer);
    bubbleWidth.textContent = message;
    transcript.textContent = message;
    const letters = Array.from(message);
    const duration = Math.max(3100, letters.length * 32 + 2400);
    const typed = document.createTextNode(reducedMotion.matches ? message : '');
    bubbleText.replaceChildren(typed);
    bubble.hidden = false;
    pet.classList.add('is-speaking');
    nextSpeech = performance.now() + duration + 5800;
    if (!reducedMotion.matches) {
      let index = 0;
      const typeNext = () => {
        const letter = letters[index++];
        typed.appendData(letter);
        if (index < letters.length) typeTimer = setTimeout(typeNext, /[.!?]/.test(letter) ? 110 : 30);
      };
      typeNext();
    }
    if (!held) speechTimer = setTimeout(finishSpeech, duration);
  }

  function schedule(delay) {
    clearTimeout(timer);
    if (document.hidden || walk || !bubble.hidden) return;
    timer = setTimeout(wake, delay);
  }

  function wake() {
    if (dialog.open || drag || hop) {
      schedule(700);
      return;
    }
    if (performance.now() >= nextSpeech) {
      say(nextHint(currentSection()));
      return;
    }
    if (reducedMotion.matches || pointing || button.matches(':focus-visible')) {
      schedule(500);
      return;
    }
    const start = offset;
    if (start > -6) direction = -1;
    else if (start < -trackWidth + 6) direction = 1;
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
    if (dragged && event.detail) return;
    say(tapReplies[tapLine++ % tapReplies.length]);
    if (reducedMotion.matches) return;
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
    const translateY = parseFloat(getComputedStyle(pet).translate.split(' ')[1]) || 0;
    const top = button.getBoundingClientRect().top - translateY;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: offset, translateY, top };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) {
      const delta = event.clientX - drag.x;
      const lift = event.clientY - drag.y;
      if (Math.hypot(delta, lift) > 7 && !dragged) {
        dragged = true;
        pet.classList.add('is-held');
        say(dragReplies[dragLine++ % dragReplies.length], true);
      }
      if (dragged) {
        const topEdge = Math.min(106, innerHeight * .32);
        const height = Math.max(topEdge - drag.top, Math.min(-12, drag.translateY + lift));
        setOffset(drag.start + delta);
        pet.style.setProperty('--pet-drag-y', height + 'px');
        pet.style.setProperty('--pet-tilt', delta > 0 ? '8deg' : '-8deg');
        pet.classList.toggle('bubble-below', drag.top + height < 150);
      }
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
    if (dragged) {
      pet.classList.remove('is-held', 'bubble-below');
      pet.style.removeProperty('--pet-drag-y');
      if (!bubble.hidden) speechTimer = setTimeout(finishSpeech, 2700);
    } else {
      schedule(550);
    }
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
    if (reducedMotion.matches && !bubble.hidden) {
      clearTimeout(typeTimer);
      bubbleText.textContent = transcript.textContent;
    }
    schedule(500);
  });
  window.addEventListener('resize', () => {
    stopWalking();
    measureTrack();
    setOffset(offset);
    schedule(1100);
  });

  const avoidControls = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      pet.classList.toggle(target === work ? 'is-at-work' : 'is-at-contact', isIntersecting);
      if (isIntersecting && target !== work) prioritizeHint();
    }
  }, { rootMargin: '-65% 0px 0px' });
  avoidControls.observe(work);
  avoidControls.observe(document.querySelector('.contact-foot'));

  const guideSections = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) prioritizeHint();
  }, { rootMargin: '-55% 0px -44%' });
  sections.forEach(section => guideSections.observe(section));

  pet.hidden = false;
  measureTrack();
  schedule(960);
}
