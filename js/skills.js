export function setupSkills(ui) {
  const field = document.querySelector('.skills-sec-grid');
  const tags = [...field.querySelectorAll('.skill-tag')];
  const mobile = matchMedia('(max-width: 760px)');
  const bodies = new Map();
  let grab = null;
  let frame = 0;
  let lastTime = 0;

  tags.forEach((tag, index) => {
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    tag.prepend(mark);
    const label = tag.textContent.trim();
    tag.tabIndex = 0;
    tag.setAttribute('aria-label', label + ' 태그. 방향키로 이동');
    tag.setAttribute('aria-grabbed', 'false');
    const { x, y, angle, w } = tag.dataset;
    tag.style.setProperty('--x', Number(x) * 100 + '%');
    tag.style.setProperty('--y', Number(y) * 100 + '%');
    tag.style.setProperty('--angle', angle + 'deg');
    tag.style.setProperty('--tag-width', 'calc(' + w + ' * var(--u))');
    tag.style.setProperty('--drift', ((index % 3) - 1) * 27 + 'px');
    tag.style.setProperty('--spin', ((index % 5) - 2) * 8 + 'deg');
    tag.style.setProperty('--drop-delay', (index % 5) * 78 + 'ms');
    tag.style.setProperty('--drop-time', (760 + (index % 6) * 52) + 'ms');
    tag.dataset.state = 'waiting';
    const item = { tag, dx: 0, dy: 0, spin: 0, vx: 0, vy: 0, av: 0, moving: false };
    bodies.set(tag, item);

    const settle = () => { tag.dataset.state = 'settled'; };
    tag.addEventListener('animationend', event => { if (event.animationName === 'tag-drop') settle(); });
    tag.addEventListener('focus', () => { if (tag.dataset.state === 'waiting') settle(); });
    tag.addEventListener('keydown', event => {
      const moves = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
      const change = moves[event.key];
      if (!change) return;
      event.preventDefault();
      settle();
      placement(item);
      const distance = event.shiftKey ? 21 : 8;
      item.dx += change[0] * distance;
      item.dy += change[1] * distance;
      constrain(item, false);
      paint(item);
      ui.cue('hover');
    });
  });

  ui.observeEntrance(tags, (tag, passed) => {
    if (tag.dataset.state !== 'waiting') return;
    tag.dataset.state = passed ? 'settled' : 'falling';
  });

  function paint(b) {
    b.tag.style.translate = b.dx + 'px ' + b.dy + 'px';
    b.tag.style.rotate = b.spin + 'deg';
  }

  function placement(b) {
    const board = field.getBoundingClientRect();
    const box = b.tag.getBoundingClientRect();
    b.originX = box.left + box.width / 2 - board.left - b.dx;
    b.originY = box.top + box.height / 2 - board.top - b.dy;
    b.rx = Math.min(box.width / 2, board.width / 2);
    b.ry = Math.min(box.height / 2, board.height / 2);
    b.maxX = board.width;
    b.maxY = board.height;
  }

  function constrain(b, bounce) {
    const left = b.rx - b.originX;
    const right = Math.max(left, b.maxX - b.rx - b.originX);
    const ceiling = b.ry - b.originY;
    const floor = Math.max(ceiling, b.maxY - b.ry - b.originY);
    if (b.dx < left || b.dx > right) {
      b.dx = Math.min(right, Math.max(left, b.dx));
      b.vx = bounce ? -b.vx * .46 : 0;
      b.av *= .7;
    }
    if (b.dy < ceiling || b.dy > floor) {
      b.dy = Math.min(floor, Math.max(ceiling, b.dy));
      b.vy = bounce && Math.abs(b.vy) > 1.65 ? -b.vy * .42 : 0;
      b.vx *= .78;
      b.av *= .64;
    }
  }

  function releaseTick(time) {
    const delta = Math.min((time - lastTime) / 16.666, 2.5) || 1;
    lastTime = time;
    let active = false;
    for (const b of bodies.values()) {
      if (!b.moving) continue;
      b.vy += .27 * delta;
      b.dx += b.vx * delta;
      b.dy += b.vy * delta;
      b.spin += b.av * delta;
      b.vx *= .93 ** delta;
      b.vy *= .98 ** delta;
      b.av *= .91 ** delta;
      constrain(b, true);
      paint(b);
      const ground = b.dy >= b.maxY - b.ry - b.originY - .5;
      if (ground && Math.abs(b.vx) < .19 && Math.abs(b.vy) < .4 && Math.abs(b.av) < .15) {
        b.moving = false;
        b.vx = b.vy = b.av = 0;
      } else {
        active = true;
      }
    }
    frame = active ? requestAnimationFrame(releaseTick) : 0;
  }

  field.addEventListener('pointerdown', event => {
    const tag = event.target.closest('.skill-tag');
    if (!tag || grab || event.button !== 0 || tag.dataset.state === 'waiting') return;
    event.preventDefault();
    tag.dataset.state = 'settled';
    const b = bodies.get(tag);
    b.moving = false;
    placement(b);
    b.vx = b.vy = b.av = 0;
    tag.focus({ preventScroll: true });
    tag.setPointerCapture(event.pointerId);
    tag.setAttribute('aria-grabbed', 'true');
    tag.style.zIndex = 5;
    grab = {
      item: b, pointer: event.pointerId, startX: event.clientX - b.dx, startY: event.clientY - b.dy,
      lastX: event.clientX, lastY: event.clientY, time: performance.now()
    };
    ui.cue('select');
  });

  field.addEventListener('pointermove', event => {
    if (!grab || grab.pointer !== event.pointerId) return;
    const b = grab.item;
    const now = performance.now();
    const dt = Math.max(8, now - grab.time);
    const cap = value => Math.max(-28, Math.min(28, value));
    b.vx = .34 * b.vx + .66 * cap((event.clientX - grab.lastX) * 16 / dt);
    b.vy = .34 * b.vy + .66 * cap((event.clientY - grab.lastY) * 16 / dt);
    b.dx = event.clientX - grab.startX;
    b.dy = event.clientY - grab.startY;
    grab.lastX = event.clientX;
    grab.lastY = event.clientY;
    grab.time = now;
    constrain(b, false);
    paint(b);
  });

  function release(event, cancelled = false) {
    if (!grab || grab.pointer !== event.pointerId) return;
    const { item: b, time } = grab;
    grab = null;
    b.tag.setAttribute('aria-grabbed', 'false');
    b.tag.style.zIndex = '';
    if (b.tag.hasPointerCapture(event.pointerId)) b.tag.releasePointerCapture(event.pointerId);
    if (cancelled || performance.now() - time > 100) b.vx = b.vy = 0;
    b.av = Math.max(-7, Math.min(7, b.vx * .28));
    b.moving = true;
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(releaseTick);
    }
    if (!cancelled) ui.cue('release');
  }
  field.addEventListener('pointerup', event => release(event));
  field.addEventListener('pointercancel', event => release(event, true));
  field.addEventListener('lostpointercapture', event => release(event, true));

  mobile.addEventListener('change', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    for (const b of bodies.values()) {
      b.moving = false;
      b.dx = b.dy = b.spin = 0;
      paint(b);
    }
  });
}
