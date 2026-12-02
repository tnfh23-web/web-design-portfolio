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
      if (!passed && node.dataset.reveal === 'title') {
        decode(node, { duration: 740, delay: Number(node.dataset.delay) || 0 });
      }
    });
    document.addEventListener('focusin', event => {
      event.target.closest('[data-reveal]')?.classList.add('is-visible');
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
  const glyphs = 'ADEFHKNPRSTXZ047';

  function decode(element, { duration = 340, delay = 0 } = {}) {
    const { real, effect } = prepareLabel(element);
    const state = labels.get(element);
    const generation = ++state.generation;
    const characters = Array.from(real.textContent.trim());
    const start = performance.now() + delay;
    let lastCycle = -1;
    function update(time) {
      if (generation !== state.generation) return;
      const progress = (time - start) / duration;
      if (progress >= 1) {
        element.classList.remove('is-scanning');
        return;
      }
      if (progress >= 0) {
        const cycle = Math.floor((time - start) / 39);
        if (cycle !== lastCycle) {
          lastCycle = cycle;
          element.classList.add('is-scanning');
          effect.textContent = characters.map((character, index) => {
            const release = .12 + ((index * 11 + 5) % 17) / 22;
            if (!/[\p{L}\p{N}]/u.test(character) || progress > release) return character;
            return glyphs[(index * 13 + cycle * 7) % glyphs.length];
          }).join('');
        }
      }
      requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  function prepareLabel(element) {
    const known = labels.get(element);
    if (known?.real.parentElement === element) return known;
    if (known) known.generation++;
    element.classList.remove('is-scanning');
    const real = document.createElement('span');
    real.className = 'scan-original';
    real.append(...element.childNodes);
    const effect = document.createElement('span');
    effect.setAttribute('aria-hidden', 'true');
    effect.className = 'scan-overlay';
    element.classList.add('scan-label');
    element.replaceChildren(real, effect);
    const state = { real, effect, generation: 0 };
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
    const finish = () => {
      state.generation++;
      element.classList.remove('is-scanning');
    };
    control?.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') decode(element);
    });
    control?.addEventListener('pointerleave', finish);
    control?.addEventListener('focus', () => { if (control.matches(':focus-visible')) decode(element); });
    control?.addEventListener('blur', finish);
    return element;
  }

  function playPanelIntro(dialog) {
    for (const [query, delay] of [['[data-detail-type]', 190], ['#project-title', 310]]) {
      decode(dialog.querySelector(query), { duration: 540, delay });
    }
  }

  const soundLabel = audioButton.querySelector('span');
  document.querySelectorAll('.site-header nav a,.brand span,.sound > span,.contact-links > a,.back-top span').forEach(decorateLabel);
  const music = new window.Audio('assets/audio/workbench-loop.wav');
  music.preload = 'none';
  music.loop = true;
  music.volume = .75;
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
    enabled = !enabled;
    audioButton.setAttribute('aria-pressed', String(enabled));
    prepareLabel(soundLabel).real.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    decode(soundLabel);
    if (!enabled) {
      music.pause();
      return;
    }
    music.play().catch(() => {});
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio ||= new Audio();
      await audio.resume();
      cue('select');
    } catch {
      // The music can still play through the media element.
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

  window.PortfolioUI = { lenis, scrollTo, navigate, observeEntrance, setupEntrances, cue, decorateLabel, playPanelIntro };
  document.fonts.ready.then(() => {
    lenis?.resize();
    ScrollTrigger?.refresh();
  });
})();
