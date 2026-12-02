export function setupSkills(ui) {
  const field = document.querySelector('.skills-sec-grid');
  const tags = [...field.querySelectorAll('.skill-tag')];
  const matter = window.Matter;
  const items = tags.map((tag, index) => {
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    tag.prepend(mark);
    const label = tag.textContent.trim();
    const { x, y, angle, w } = tag.dataset;
    tag.tabIndex = 0;
    tag.setAttribute('aria-label', label + ' 태그. 방향키로 이동');
    tag.setAttribute('aria-grabbed', 'false');
    tag.style.setProperty('--x', Number(x) * 100 + '%');
    tag.style.setProperty('--y', Number(y) * 100 + '%');
    tag.style.setProperty('--angle', angle + 'deg');
    tag.style.setProperty('--tag-width', 'calc(' + w + ' * var(--u))');
    return { tag, index, angle: Number(angle) * Math.PI / 180, body: null, queued: false };
  });
  if (!matter) return;

  const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = matter;
  const engine = Engine.create({ enableSleeping: true, positionIterations: 8 });
  engine.gravity.y = .93;
  let boundaries = [];
  let grabbed = null;
  let viewport;
  let frame = 0;
  let previous = 0;
  let accumulator = 0;
  let sinceDisturbance = 0;
  let alive = false;
  const timestep = 1000 / 60;

  function bounds() {
    const { clientWidth: width, clientHeight: height } = field;
    if (viewport?.width === width && viewport.height === height) return;
    viewport = { width, height };
    boundaries.forEach(body => Composite.remove(engine.world, body));
    const slab = { isStatic: true, friction: .52, restitution: .23 };
    const floor = height - Math.min(22, height * .064);
    boundaries = [
      Bodies.rectangle(width / 2, floor + 40, width + 140, 80, slab),
      Bodies.rectangle(-26, height / 2, 64, height * 4, slab),
      Bodies.rectangle(width + 26, height / 2, 64, height * 4, slab),
    ];
    Composite.add(engine.world, boundaries);
    if (grabbed) release(grabbed.pointer, true);
    for (const item of items) {
      if (!item.body) continue;
      const position = item.body.position;
      const x = position.x / (item.worldWidth || width) * width;
      const y = position.y / (item.worldHeight || height) * height;
      Composite.remove(engine.world, item.body);
      item.tag.style.translate = '';
      item.tag.style.rotate = '';
      mount(item, false, { x, y });
    }
    start();
  }

  function mount(item, fall = true, position = null) {
    const { tag, angle, index } = item;
    const fieldRect = field.getBoundingClientRect();
    const rect = tag.getBoundingClientRect();
    item.x = rect.left + rect.width / 2 - fieldRect.left;
    item.y = rect.top + rect.height / 2 - fieldRect.top;
    item.worldWidth = viewport.width;
    item.worldHeight = viewport.height;
    const { offsetWidth: width, offsetHeight: height } = tag;
    const safeX = x => Math.min(viewport.width - width / 2 - 8, Math.max(width / 2 + 8, x));
    const from = position || {
      x: item.x + ((index * 7 % 9) - 4) * Math.min(11, viewport.width * .014),
      y: fall ? -height / 2 - (index * 5 % 7) * 15 : item.y,
    };
    const body = Bodies.rectangle(safeX(from.x), from.y, width - 1, height - 1, {
      angle,
      chamfer: { radius: 1.5 },
      restitution: .45,
      friction: .30,
      frictionAir: .017,
      sleepThreshold: 38,
    });
    item.body = body;
    item.queued = false;
    sinceDisturbance = 0;
    tag.dataset.state = fall ? 'falling' : 'settled';
    Composite.add(engine.world, body);
    if (fall) {
      Body.setVelocity(body, { x: ((index * 11 % 13) - 6) * .50, y: 1.8 });
      Body.setAngularVelocity(body, ((index * 3 % 11) - 5) * .011);
    }
    paint(item);
    start();
  }

  function paint({ tag, body, x, y, angle }) {
    tag.style.translate = `${body.position.x - x}px ${body.position.y - y}px`;
    tag.style.rotate = body.angle - angle + 'rad';
  }

  function tick(now) {
    accumulator += Math.min(now - previous, 42);
    previous = now;
    while (accumulator >= timestep) {
      Engine.update(engine, timestep);
      accumulator -= timestep;
      sinceDisturbance += timestep;
    }
    if (grabbed) sinceDisturbance = 0;
    const atRest = sinceDisturbance > 2650 && items.every(({ body }) =>
      !body || body.speed < .85 && body.angularSpeed < .016);
    const stopDrift = !grabbed && (atRest || sinceDisturbance > 4300);
    alive = Boolean(grabbed);
    for (const item of items) {
      if (!item.body) continue;
      if (stopDrift && !item.body.isSleeping) Sleeping.set(item.body, true);
      if (!item.body.isSleeping) alive = true;
      else if (item.tag.dataset.state === 'falling') item.tag.dataset.state = 'settled';
      paint(item);
    }
    frame = alive ? requestAnimationFrame(tick) : 0;
  }

  function start() {
    if (frame) return;
    previous = performance.now();
    accumulator = 0;
    frame = requestAnimationFrame(tick);
  }

  bounds();
  new ResizeObserver(bounds).observe(field);
  items.forEach(({ tag }) => { tag.dataset.state = 'waiting'; });
  const byTag = new Map(items.map(item => [item.tag, item]));
  ui.observeEntrance(tags, (tag, passed) => {
    const item = byTag.get(tag);
    if (item.body || item.queued) return;
    if (passed) {
      mount(item, false);
      return;
    }
    item.queued = true;
    setTimeout(() => {
      if (!item.body) mount(item);
    }, (item.index * 5 % 9) * 49);
  });

  function point(event) {
    const rect = field.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  field.addEventListener('pointerdown', event => {
    const item = byTag.get(event.target.closest('.skill-tag'));
    if (!item?.body || grabbed || event.button !== 0) return;
    event.preventDefault();
    const at = point(event);
    const { body, tag } = item;
    Sleeping.set(body, false);
    const joint = Constraint.create({
      pointA: at,
      bodyB: body,
      pointB: { x: at.x - body.position.x, y: at.y - body.position.y },
      length: 0,
      stiffness: .26,
      damping: .17,
      angularStiffness: .7,
    });
    Composite.add(engine.world, joint);
    grabbed = { item, joint, pointer: event.pointerId, at, time: performance.now(), vx: 0, vy: 0 };
    tag.setPointerCapture(event.pointerId);
    tag.focus({ preventScroll: true });
    tag.setAttribute('aria-grabbed', 'true');
    tag.style.zIndex = 5;
    ui.cue('select');
    start();
  });

  field.addEventListener('pointermove', event => {
    if (!grabbed || event.pointerId !== grabbed.pointer) return;
    const at = point(event);
    const now = performance.now();
    const factor = timestep / Math.max(8, now - grabbed.time);
    grabbed.vx = grabbed.vx * .36 + (at.x - grabbed.at.x) * factor * .64;
    grabbed.vy = grabbed.vy * .36 + (at.y - grabbed.at.y) * factor * .64;
    grabbed.joint.pointA = at;
    grabbed.at = at;
    grabbed.time = now;
  });

  function release(pointer, cancelled = false) {
    if (!grabbed || grabbed.pointer !== pointer) return;
    const { joint, item, time, vx, vy } = grabbed;
    grabbed = null;
    sinceDisturbance = 0;
    const { body, tag } = item;
    Composite.remove(engine.world, joint);
    tag.setAttribute('aria-grabbed', 'false');
    tag.style.zIndex = '';
    if (tag.hasPointerCapture(pointer)) tag.releasePointerCapture(pointer);
    if (cancelled || performance.now() - time > 105) return;
    const cap = value => Math.min(24, Math.max(-24, value));
    Body.setVelocity(body, { x: cap(body.velocity.x * .31 + vx * .43), y: cap(body.velocity.y * .31 + vy * .43) });
    ui.cue('release');
  }

  field.addEventListener('pointerup', event => release(event.pointerId));
  field.addEventListener('pointercancel', event => release(event.pointerId, true));
  field.addEventListener('lostpointercapture', event => release(event.pointerId, true));

  for (const item of items) {
    const { tag } = item;
    tag.addEventListener('focus', () => { if (!item.body) mount(item, false); });
    tag.addEventListener('keydown', event => {
      const directions = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      const speed = event.shiftKey ? 8 : 4;
      sinceDisturbance = 0;
      Sleeping.set(item.body, false);
      Body.setVelocity(item.body, { x: direction[0] * speed, y: direction[1] * speed });
      start();
    });
  }
}
