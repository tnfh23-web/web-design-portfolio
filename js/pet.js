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
const landingReplies = [
  '착지 성공!',
  '바닥이 반가울 줄은 몰랐어요.',
  '삑! 부품은 다 붙어 있어요.',
];
const walkSpeed = 14;
const chatPause = 5700;
const speechDuration = 4800;
const speechFade = 250;
const gravity = 1050;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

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
  let groundTop = 0;
  let lift = 0;
  let direction = -1;
  let walk;
  let hop;
  let flightFrame = 0;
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
    groundTop = button.getBoundingClientRect().top - lift;
  }

  function setOffset(value) {
    offset = clamp(value, -trackWidth, 0);
    pet.style.setProperty('--pet-offset', offset + 'px');
    pet.classList.toggle('bubble-right', offset < centerOffset);
  }

  function setLift(value) {
    lift = clamp(value, Math.min(0, 8 - groundTop), 0);
    pet.style.setProperty('--pet-drag-y', lift + 'px');
    pet.classList.toggle('bubble-below', lift < 0 && groundTop + lift < 110);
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

  function scheduleChatter(delay = chatPause) {
    clearTimeout(chatTimer);
    const canChat = () => !document.hidden && !drag && !hop && !flightFrame && !dialog.open && bubble.hidden;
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
    bubble.classList.remove('is-fading');
    pet.classList.remove('is-speaking');
  }

  function finishSpeech() {
    hideSpeech();
    scheduleChatter();
    scheduleWalk();
  }

  function giveReadingTime(startedAt) {
    const fade = reducedMotion.matches ? 0 : speechFade;
    const remaining = speechDuration - (performance.now() - startedAt);
    speechTimer = setTimeout(() => {
      bubble.classList.add('is-fading');
      speechTimer = setTimeout(finishSpeech, fade);
    }, Math.max(3300, remaining) - fade);
  }

  function say(message, { duringDrag = false } = {}) {
    if (document.hidden || dialog.open) return;
    stopWalking();
    clearTimeout(chatTimer);
    clearTimeout(speechTimer);
    clearTimeout(typeTimer);
    bubble.classList.remove('is-fading');
    bubbleWidth.textContent = message;
    transcript.textContent = message;
    const letters = Array.from(message);
    const startedAt = performance.now();
    const typed = document.createTextNode(reducedMotion.matches ? message : '');
    bubbleText.replaceChildren(typed);
    bubble.hidden = false;
    pet.classList.add('is-speaking');
    if (reducedMotion.matches) {
      if (!duringDrag) giveReadingTime(startedAt);
      return;
    }
    let index = 0;
    const typeNext = () => {
      const letter = letters[index++];
      typed.appendData(letter);
      if (index < letters.length) typeTimer = setTimeout(typeNext, /[.!?]/.test(letter) ? 110 : 30);
      else if (!duringDrag) giveReadingTime(startedAt);
    };
    typeNext();
  }

  function scheduleWalk(delay = 650) {
    clearTimeout(walkTimer);
    if (document.hidden || walk || flightFrame || drag || hop || dialog.open || !bubble.hidden || !trackWidth ||
        reducedMotion.matches || pointing || button.matches(':focus-visible')) return;
    walkTimer = setTimeout(startWalking, delay);
  }

  function startWalking() {
    const start = offset;
    if (start === 0) direction = -1;
    else if (start === -trackWidth) direction = 1;
    setOffset(direction < 0 ? -trackWidth : 0);
    const duration = Math.abs(offset - start) * 1000 / walkSpeed;
    sprite.style.setProperty('--pet-look', direction * 2 + 'px');
    pet.classList.add('is-walking');
    walk = pet.animate([
      { transform: `translateX(${start}px)` },
      { transform: `translateX(${offset}px)` },
    ], { duration });
    walk.onfinish = () => {
      walk = undefined;
      pet.classList.remove('is-walking');
      scheduleWalk(750);
    };
  }

  function cancelFlight() {
    cancelAnimationFrame(flightFrame);
    flightFrame = 0;
    pet.classList.remove('is-airborne');
  }

  function land(reply) {
    cancelFlight();
    setLift(0);
    if (reply && !bubble.hidden) say(reply);
    else finishSpeech();
  }

  function throwPet(vx, vy, reply) {
    if (reducedMotion.matches || (lift === 0 && !vx && vy >= 0)) {
      land(reply);
      return;
    }
    pet.classList.add('is-airborne');
    let time = performance.now();
    let bounced = false;
    const advance = now => {
      // Allow late frames to catch up without jumping after a long pause.
      const dt = clamp((now - time) / 1000, 0, .12);
      time = now;
      const nextX = offset + vx * dt;
      setOffset(nextX);
      vx *= offset === nextX ? Math.exp(-1.2 * dt) : -.32;
      const nextY = lift + vy * dt + .5 * gravity * dt * dt;
      setLift(nextY);
      vy += gravity * dt;
      if (nextY < lift) vy = Math.max(0, -vy * .2);
      pet.style.setProperty('--pet-tilt', clamp(vx / 40, -12, 12) + 'deg');
      if (lift === 0 && vy >= 0) {
        if (bounced || vy < 240) {
          land(reply);
          return;
        }
        bounced = true;
        vx *= .65;
        vy = -Math.min(190, vy * .26);
      }
      flightFrame = requestAnimationFrame(advance);
    };
    flightFrame = requestAnimationFrame(advance);
  }

  button.addEventListener('click', event => {
    if (event.detail && (dragged || flightFrame)) return;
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
    cancelFlight();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: offset, lift, samples: [event] };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) {
      const delta = event.clientX - drag.x;
      const rise = event.clientY - drag.y;
      if (Math.hypot(delta, rise) > 7 && !dragged) {
        dragged = true;
        pet.classList.add('is-held');
        say(dragReplies[dragLine % dragReplies.length], { duringDrag: true });
      }
      if (dragged) {
        drag.samples = drag.samples.filter(sample => event.timeStamp - sample.timeStamp <= 100);
        const previous = drag.samples.at(-1);
        drag.samples.push(event);
        setOffset(drag.start + delta);
        setLift(Math.min(-8, drag.lift + rise));
        const movement = previous ? event.clientX - previous.clientX : 0;
        pet.style.setProperty('--pet-tilt', clamp(movement, -8, 8) + 'deg');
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
    const last = drag.samples.at(-1);
    const first = drag.samples.find(sample => last.timeStamp - sample.timeStamp <= 85);
    const dt = Math.max(16, last.timeStamp - first.timeStamp) / 1000;
    const fresh = dragged && event.type === 'pointerup' && event.timeStamp - last.timeStamp < 90;
    drag = undefined;
    if (!dragged && lift === 0) {
      scheduleChatter();
      scheduleWalk();
      return;
    }
    pet.classList.remove('is-held');
    const vx = fresh ? clamp((last.clientX - first.clientX) / dt, -540, 540) : 0;
    const vy = fresh ? clamp((last.clientY - first.clientY) / dt, -1080, 820) : 0;
    const reply = dragged ? landingReplies[dragLine++ % landingReplies.length] : '';
    throwPet(vx, vy, reply);
  }
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bubble.hidden) finishSpeech();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopWalking();
      if (flightFrame) land();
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
    if (flightFrame) land();
    if (reducedMotion.matches && !bubble.hidden && bubbleText.textContent !== transcript.textContent) {
      clearTimeout(typeTimer);
      bubbleText.textContent = transcript.textContent;
      if (!drag) giveReadingTime(performance.now());
    }
    scheduleWalk();
    scheduleChatter();
  });
  window.addEventListener('resize', () => {
    stopWalking();
    measureTrack();
    setOffset(offset);
    setLift(lift);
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
