(() => {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const lenis = Lenis ? new Lenis({ smoothWheel: true, lerp: .08, autoRaf: !gsap }) : null;
  if (lenis && gsap) {
    if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const header = document.querySelector('.site-header');
  let lastScroll = Math.max(0, window.scrollY);
  let travel = 0;

  function updateHeader() {
    const position = Math.max(0, window.scrollY);
    const delta = position - lastScroll;
    lastScroll = position;
    const atTop = position <= 8;
    header.classList.toggle('is-scrolled', !atTop);
    if (atTop) {
      travel = 0;
      header.classList.remove('is-hidden');
      return;
    }
    if (!delta) return;
    if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
    travel += delta;
    if (travel < 12 && travel > -8) return;
    header.classList.toggle('is-hidden', travel > 0);
    travel = 0;
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function scrollTo(target, options = {}) {
    if (lenis) {
      lenis.scrollTo(target, options);
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' });
    } else {
      target?.scrollIntoView({ behavior: options.immediate ? 'instant' : 'smooth' });
    }
  }

  function navigate(target, hash) {
    if (!target) return;
    if (hash && location.hash !== hash) history.pushState(null, '', hash);
    scrollTo(target);
  }

  function observeEntrance(nodes, enter) {
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(node => enter(node));
      return;
    }
    const remaining = new Set(nodes);
    let observer;
    function connect() {
      observer?.disconnect();
      if (!remaining.size) {
        window.removeEventListener('resize', connect);
        return;
      }
      const inset = Math.min(180, innerHeight * .18);
      observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          if (!isIntersecting && boundingClientRect.bottom >= 0) continue;
          observer.unobserve(target);
          remaining.delete(target);
          enter(target, !isIntersecting);
        }
      }, { rootMargin: '0px 0px -' + inset + 'px 0px' });
      remaining.forEach(node => observer.observe(node));
    }
    connect();
    window.addEventListener('resize', connect, { passive: true });
  }

  function setupEntrances() {
    const units = [...document.querySelectorAll('[data-reveal]')];
    units.forEach(node => node.style.setProperty('--reveal-delay', (Number(node.dataset.delay) || 0) + 'ms'));
    document.documentElement.classList.add('motion-on');
    observeEntrance(units, (node, passed) => {
      if (passed) node.classList.add('is-past');
      node.classList.add('is-visible');
      if (!node.classList.contains('is-past') && node.dataset.reveal === 'title') {
        decode(node, { duration: 1120, delay: Number(node.dataset.delay) || 0 });
      }
    });
    document.addEventListener('focusin', event => {
      const unit = event.target.closest('[data-reveal]');
      if (unit && !unit.classList.contains('is-visible')) unit.classList.add('is-past', 'is-visible');
    });
    const lastUnits = units.filter(node => node.closest('.contact-sec'));
    const revealPageEnd = () => {
      if (scrollY + innerHeight < document.documentElement.scrollHeight - 3) return;
      lastUnits.forEach(node => {
        const { top, bottom } = node.getBoundingClientRect();
        if (top < innerHeight && bottom > 0) node.classList.add('is-visible');
      });
    };
    window.addEventListener('scroll', revealPageEnd, { passive: true });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip')) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    navigate(target, hash);
  });

  const audioButton = document.querySelector('.sound');
  const labels = new WeakMap();
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const glyphInterval = 42;
  const scrambleWidth = 3;
  const scramblable = /[A-Za-z0-9]/;

  function finishDecode(element) {
    const state = labels.get(element);
    if (!state) return;
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    element.classList.remove('is-scanning');
  }

  function decode(element, { duration = 1000, delay = 0 } = {}) {
    const state = prepareLabel(element);
    finishDecode(element);
    const { real, effect } = state;
    effect.replaceChildren(...Array.from(real.childNodes, node => node.cloneNode(true)));
    const walker = document.createTreeWalker(effect, NodeFilter.SHOW_TEXT);
    const runs = [];
    let count = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const characters = Array.from(node.data, value => ({
        value,
        order: scramblable.test(value) ? count++ : -1
      }));
      runs.push({ node, characters });
    }
    if (!count) return;

    const start = performance.now() + delay;
    let lastCycle = -1;
    let lastFixed = -1;
    function paint(fixed, cycle, width = scrambleWidth) {
      for (const { node, characters } of runs) {
        node.data = characters.map(({ value, order }) => {
          if (order < 0 || order < fixed) return value;
          if (order >= fixed + width) return '\u00a0';
          return glyphs[(order * 11 + cycle * 7) % glyphs.length];
        }).join('');
      }
    }

    function update(time) {
      const progress = (time - start) / duration;
      if (progress >= 1) return finishDecode(element);
      if (progress >= 0) {
        const cycle = Math.floor((time - start) / glyphInterval);
        const fixed = Math.floor(progress ** .72 * count);
        if (cycle !== lastCycle || fixed !== lastFixed) {
          lastCycle = cycle;
          lastFixed = fixed;
          paint(fixed, cycle);
        }
      }
      state.frame = requestAnimationFrame(update);
    }

    paint(0, 0, delay ? 0 : scrambleWidth);
    element.classList.add('is-scanning');
    state.frame = requestAnimationFrame(update);
  }

  function prepareLabel(element) {
    const known = labels.get(element);
    if (known?.real.parentElement === element) return known;
    if (known) finishDecode(element);
    const real = document.createElement('span');
    real.className = 'scan-original';
    real.append(...element.childNodes);
    const effect = document.createElement('span');
    effect.setAttribute('aria-hidden', 'true');
    effect.className = 'scan-overlay';
    element.classList.add('scan-label');
    element.replaceChildren(real, effect);
    const state = { real, effect, frame: 0 };
    labels.set(element, state);
    return state;
  }

  function decorateLabel(element) {
    if (!element) return;
    const control = element.closest('button,a');
    if (element === control) {
      const inner = document.createElement('span');
      inner.append(...element.childNodes);
      element.append(inner);
      element = inner;
    }
    const state = prepareLabel(element);
    if (state.bound) return;
    state.bound = true;
    const finish = () => finishDecode(element);
    control?.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') decode(element);
    });
    control?.addEventListener('pointerleave', finish);
    control?.addEventListener('focus', () => { if (control.matches(':focus-visible')) decode(element); });
    control?.addEventListener('blur', finish);
    return element;
  }

  function playPanelIntro(dialog) {
    decode(dialog.querySelector('[data-detail-type]'), { duration: 1000 });
  }

  const soundLabel = audioButton.querySelector('span');
  document.querySelectorAll('.site-header nav a,.brand span,.sound > span,.contact-links > a,.back-top span').forEach(decorateLabel);
  let audio = null;
  let enabled = false;
  let lastHover = 0;
  const sounds = {
    hover: [1050, 665, .057, .125, 'triangle'],
    select: [245, 124, .14, .24, 'triangle'],
    drawer: [235, 79, .24, .22, 'triangle'],
    close: [190, 93, .14, .2, 'triangle'],
    release: [408, 137, .12, .144, 'sine']
  };

  function cue(type) {
    if (!enabled || !audio || audio.state !== 'running') return;
    const [from, to, duration, volume, wave] = sounds[type] || sounds.select;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const start = audio.currentTime;
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .008);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(envelope).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  audioButton.addEventListener('click', async () => {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    enabled = !enabled;
    audioButton.setAttribute('aria-pressed', String(enabled));
    prepareLabel(soundLabel).real.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    decode(soundLabel);
    if (!enabled) return;
    try {
      audio ||= new Audio();
      await audio.resume();
      cue('select');
    } catch {
      enabled = false;
      audioButton.setAttribute('aria-pressed', 'false');
      prepareLabel(soundLabel).real.textContent = 'SOUND OFF';
      finishDecode(soundLabel);
    }
  });

  document.addEventListener('pointerover', event => {
    if (!enabled || event.pointerType === 'touch') return;
    const target = event.target.closest('button,a,.skill-tag');
    if (!target || target.matches('.work-thumb') || target.contains(event.relatedTarget) || performance.now() - lastHover < 68) return;
    lastHover = performance.now();
    cue('hover');
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.sound,.close-work,[data-open-work],.project-dialog') || !event.target.closest('button,a')) return;
    cue('select');
  });

  window.PortfolioUI = { lenis, scrollTo, navigate, observeEntrance, setupEntrances, cue, decorateLabel, playPanelIntro, finishDecode };
  document.fonts.ready.then(() => {
    lenis?.resize();
    ScrollTrigger?.refresh();
  });
})();
