const chatter = [
  '안녕하세요? 저는 여기 사는 픽셀봇이에요.',
  '오늘도 바닥 순찰 중이에요. 같이 걸을래요?',
  ({ sound }) => sound
    ? '지금 들리는 소리, 저도 좋아해요.'
    : '위쪽 SOUND OFF를 누르면 배경음이랑 효과음이 들려요.',
  '어디까지 구경하셨어요?',
  'WORK에서 프로젝트 썸네일을 누르면 오른쪽에서 상세 화면이 열려요.',
  '저는 한 바퀴 더 돌고 올게요.',
  '잠깐 쉬어도 돼요. 저도 작은 다리로 걷다 보면 힘들거든요.',
  ({ touch }) => touch
    ? '표지의 흑백 이미지를 한 번 누르면 멈추고 색이 돌아와요.'
    : '표지의 흑백 이미지에 마우스를 올리면 멈추고 색이 돌아와요.',
  '저랑 눈 마주쳤죠?',
  '저를 잡고 위로 끌어볼래요? 높은 데선 뭐가 보일까요?',
  'WORK에서 분류 이름을 누르면 그 분류의 작업만 볼 수 있어요.',
  '오늘 뭐가 제일 마음에 들었어요?',
  '어라, 방금 지나온 데가 여기였나요?',
  '떨어진 스킬 태그도 잡을 수 있어요. 움직이다 놓으면 날아가요.',
  '여기서 잠깐만요. 발이 꼬였어요.',
  '낯익은 화면인데도 다시 보면 새로 보여요.',
  'WORK의 Vibe 분류에서 리플로우와 잔상을 볼 수 있어요.',
  '혹시 저도 저 괄호 안에 들어갈 수 있을까요?',
  '한 바퀴 다 돌면 또 인사할게요.',
];
const tapReplies = [
  '삑! 놀랐잖아요.',
  '방금 제가 얼마나 높이 뛰었는지 보셨어요?',
  '눌러도 좋지만 저를 잡아서 옮겨볼 수도 있어요.',
];
const dragReplies = [
  '앗, 발이 바닥에서 떨어졌어요!',
  '우와, 화면이 다 보여요!',
  '저 지금 배터리 없이 날고 있어요!',
];
const chatPauses = [12000, 16000, 14000, 18000];
const gravity = 2350;
const accelerate = 'cubic-bezier(.3333,0,.6667,.3333)';
const decelerate = 'cubic-bezier(.3333,.6667,.6667,1)';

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
  const touch = matchMedia('(hover: none)');
  let offset = 0;
  let centerOffset = 0;
  let trackWidth = 0;
  let direction = -1;
  let walk;
  let hop;
  let landing;
  let walkTimer;
  let chatTimer;
  let speechTimer;
  let typeTimer;
  let chatLine = 0;
  let tapLine = 0;
  let dragLine = 0;
  let pointing = false;
  let drag;
  let dragged = false;

  function measureTrack() {
    const right = parseFloat(getComputedStyle(pet).right);
    const width = button.offsetWidth;
    const rightmostX = innerWidth - right - width;
    trackWidth = Math.max(0, rightmostX - Math.max(14, right));
    centerOffset = (innerWidth - width) / 2 - rightmostX;
  }

  function setOffset(value) {
    offset = Math.max(-trackWidth, Math.min(0, value));
    pet.style.setProperty('--pet-offset', offset + 'px');
    orientBubble(offset);
  }

  function orientBubble(position) {
    pet.classList.toggle('bubble-right', position < centerOffset);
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

  function scheduleChatter(delay = chatPauses[chatLine % chatPauses.length]) {
    clearTimeout(chatTimer);
    const canChat = () => !document.hidden && !drag && !hop && !landing && !dialog.open && bubble.hidden;
    if (!canChat()) return;
    chatTimer = setTimeout(() => {
      if (!canChat()) return;
      const line = chatter[chatLine++ % chatter.length];
      say(typeof line === 'function' ? line({
        sound: sound.getAttribute('aria-pressed') === 'true',
        touch: touch.matches,
      }) : line);
    }, delay);
  }

  function hideSpeech() {
    clearTimeout(speechTimer);
    clearTimeout(typeTimer);
    bubble.hidden = true;
    pet.classList.remove('is-speaking');
  }

  function finishSpeech() {
    hideSpeech();
    scheduleChatter();
    scheduleWalk();
  }

  function giveReadingTime(characters) {
    speechTimer = setTimeout(finishSpeech, Math.max(5500, characters * 145));
  }

  function say(message, interactive = false) {
    if (document.hidden || dialog.open || (!interactive && (drag || hop || landing))) return;
    stopWalking();
    clearTimeout(chatTimer);
    clearTimeout(speechTimer);
    clearTimeout(typeTimer);
    bubbleWidth.textContent = message;
    transcript.textContent = message;
    const letters = Array.from(message);
    const typed = document.createTextNode(reducedMotion.matches ? message : '');
    bubbleText.replaceChildren(typed);
    bubble.hidden = false;
    pet.classList.add('is-speaking');
    if (reducedMotion.matches) {
      giveReadingTime(letters.length);
      return;
    }
    let index = 0;
    const typeNext = () => {
      const letter = letters[index++];
      typed.appendData(letter);
      if (index < letters.length) typeTimer = setTimeout(typeNext, /[.!?]/.test(letter) ? 110 : 30);
      else giveReadingTime(letters.length);
    };
    typeNext();
  }

  function scheduleWalk(delay = 650) {
    clearTimeout(walkTimer);
    if (document.hidden || walk || landing || drag || hop || dialog.open || !bubble.hidden ||
        reducedMotion.matches || pointing || button.matches(':focus-visible')) return;
    walkTimer = setTimeout(startWalking, delay);
  }

  function startWalking() {
    const start = offset;
    if (start > -6) direction = -1;
    else if (start < -trackWidth + 6) direction = 1;
    const step = Math.min(206, innerWidth * .28);
    const end = start + direction * step;
    // Change the bubble's side at the middle so it stays inside the viewport.
    setOffset((start - centerOffset) * (end - centerOffset) < 0 ? centerOffset : end);
    orientBubble((start + offset) / 2);
    const duration = Math.max(260, Math.abs(offset - start) * 5.5);
    sprite.style.setProperty('--pet-look', direction * 2 + 'px');
    pet.classList.add('is-walking');
    walk = pet.animate([
      { transform: `translateX(${start}px)` },
      { transform: `translateX(${offset}px)` },
    ], { duration, easing: 'cubic-bezier(.34,.13,.62,.89)' });
    walk.onfinish = () => {
      walk = undefined;
      pet.classList.remove('is-walking');
      scheduleWalk(400);
    };
  }

  function dropFrom(height, onLand) {
    if (reducedMotion.matches || height < 2) {
      onLand();
      return;
    }
    const fallTime = Math.sqrt(2 * height / gravity);
    const rebound = Math.min(18, height * .105);
    const bounceTime = Math.sqrt(2 * rebound / gravity);
    const total = fallTime + 2 * bounceTime;
    landing = pet.animate([
      { translate: `0 ${-height}px`, easing: accelerate },
      { translate: '0 0px', offset: fallTime / total, easing: decelerate },
      { translate: `0 ${-rebound}px`, offset: (fallTime + bounceTime) / total, easing: accelerate },
      { translate: '0 0px' },
    ], { duration: total * 1000 });
    landing.onfinish = () => {
      landing = undefined;
      onLand();
    };
  }

  button.addEventListener('click', event => {
    if (dragged && event.detail) return;
    stopWalking();
    clearTimeout(chatTimer);
    hideSpeech();
    const reply = tapReplies[tapLine++ % tapReplies.length];
    if (reducedMotion.matches) {
      say(reply);
      return;
    }
    hop?.cancel();
    hop = sprite.animate([
      { translate: '0 0' },
      { translate: '0 -11px', offset: .43 },
      { translate: '0 0' },
    ], { duration: 310, easing: 'ease-in-out' });
    hop.onfinish = () => {
      hop = undefined;
      say(reply);
    };
  });
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    pointing = true;
    stopWalking();
  });
  button.addEventListener('pointerleave', () => {
    pointing = false;
    scheduleWalk();
  });
  button.addEventListener('focus', stopWalking);
  button.addEventListener('blur', () => scheduleWalk());

  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stopWalking();
    clearTimeout(chatTimer);
    hop?.cancel();
    hop = undefined;
    dragged = false;
    const translateY = parseFloat(getComputedStyle(pet).translate.split(' ')[1]) || 0;
    const top = button.getBoundingClientRect().top - translateY;
    if (landing) {
      pet.style.setProperty('--pet-drag-y', translateY + 'px');
      landing.cancel();
      landing = undefined;
    }
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: offset, translateY, top };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) {
      const delta = event.clientX - drag.x;
      const lift = event.clientY - drag.y;
      if (Math.hypot(delta, lift) > 7 && !dragged) {
        dragged = true;
        hideSpeech();
        pet.classList.add('is-held');
        say(dragReplies[dragLine++ % dragReplies.length], true);
      }
      if (dragged) {
        const topEdge = Math.min(106, innerHeight * .32);
        const height = Math.max(topEdge - drag.top, Math.min(-12, drag.translateY + lift));
        setOffset(drag.start + delta);
        pet.style.setProperty('--pet-drag-y', height + 'px');
        pet.style.setProperty('--pet-tilt', delta > 0 ? '8deg' : '-8deg');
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
    const height = Math.max(0, -(parseFloat(pet.style.getPropertyValue('--pet-drag-y')) || 0));
    pet.classList.remove('is-held');
    pet.style.removeProperty('--pet-drag-y');
    dropFrom(height, () => {
      if (dragged && !bubble.hidden) {
        clearTimeout(speechTimer);
        if (bubbleText.textContent === transcript.textContent) {
          giveReadingTime(Array.from(transcript.textContent).length);
        }
      }
      scheduleChatter();
      scheduleWalk();
    });
  }
  button.addEventListener('pointerup', release);
  button.addEventListener('lostpointercapture', release);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bubble.hidden) finishSpeech();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopWalking();
      clearTimeout(chatTimer);
      if (!drag && !bubble.hidden) finishSpeech();
    } else {
      scheduleWalk();
      scheduleChatter();
    }
  });
  reducedMotion.addEventListener('change', () => {
    stopWalking();
    hop?.cancel();
    hop = undefined;
    landing?.cancel();
    landing = undefined;
    if (reducedMotion.matches && !bubble.hidden && bubbleText.textContent !== transcript.textContent) {
      clearTimeout(typeTimer);
      bubbleText.textContent = transcript.textContent;
      giveReadingTime(Array.from(transcript.textContent).length);
    }
    scheduleWalk();
    scheduleChatter();
  });
  window.addEventListener('resize', () => {
    stopWalking();
    measureTrack();
    setOffset(offset);
    scheduleWalk();
  });

  new MutationObserver(() => {
    if (dialog.open) {
      stopWalking();
      clearTimeout(chatTimer);
      if (!bubble.hidden) finishSpeech();
    } else {
      scheduleWalk();
      scheduleChatter();
    }
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });

  pet.hidden = false;
  measureTrack();
  scheduleWalk(550);
  scheduleChatter(5500);
}
