(() => {
  const { gsap, ScrollTrigger, Lenis } = window;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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

  function trackCurrentSection() {
    const links = new Map([...header.querySelectorAll('nav a')].map(link => [link.hash.slice(1), link]));
    const sections = [...document.querySelector('main').children].reverse();
    const contact = document.getElementById('contact');
    const visible = new Set();
    let current = links.get('home');
    let contactVisible = false;
    let observer;

    function update() {
      const section = contactVisible ? contact : sections.find(item => visible.has(item));
      if (!section) return;
      const id = section.id || (section.classList.contains('about-intro') ? 'about' : 'work');
      const link = links.get(id);
      if (link === current) return;
      current.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'location');
      current = link;
    }

    function observeSections() {
      observer?.disconnect();
      visible.clear();
      const marker = Math.round(innerHeight * .55);
      observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target);
          else visible.delete(target);
        }
        update();
      }, { rootMargin: `-${marker}px 0px -${Math.max(0, innerHeight - marker - 8)}px` });
      sections.forEach(section => observer.observe(section));
    }

    observeSections();
    window.addEventListener('resize', observeSections, { passive: true });

    new IntersectionObserver(([entry]) => {
      contactVisible = entry.intersectionRatio >= .8;
      update();
    }, { threshold: .8 }).observe(contact);
  }

  trackCurrentSection();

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
    lenis?.resize();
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
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', connect);
    };
  }

  function setupEntrances() {
    const units = [...document.querySelectorAll('[data-reveal]')];
    units.forEach(node => node.style.setProperty('--reveal-delay', (Number(node.dataset.delay) || 0) + 'ms'));
    document.documentElement.classList.add('motion-on');
    function reveal(node, passed) {
      if (node.classList.contains('is-visible')) return;
      if (passed) node.classList.add('is-past');
      node.classList.add('is-visible');
      if (passed) return;
      if (node.dataset.reveal === 'title') {
        decode(node, {
          duration: 1120,
          delay: Number(node.dataset.delay) || 0,
          highlight: 'window',
        });
      }
      if (node.dataset.reveal === 'scan') decodeLines(node, { delay: 100 });
    }
    const fixedNav = header.querySelector('nav');
    reveal(fixedNav, false);
    observeEntrance(units.filter(node => node !== fixedNav), reveal);
    document.addEventListener('focusin', event => {
      const unit = event.target.closest('[data-reveal]');
      if (unit && !unit.classList.contains('is-visible')) unit.classList.add('is-past', 'is-visible');
    });
    const contact = document.querySelector('.contact-sec');
    const lastUnits = units.filter(node => contact.contains(node));
    let contactVisible = false;
    const revealPageEnd = () => {
      if (!contactVisible || scrollY + innerHeight < document.documentElement.scrollHeight - 3) return;
      lastUnits.forEach(node => {
        const { top, bottom } = node.getBoundingClientRect();
        if (top < innerHeight && bottom > 0) reveal(node, false);
      });
    };
    new IntersectionObserver(([entry]) => {
      contactVisible = entry.isIntersecting;
      if (contactVisible) revealPageEnd();
    }).observe(contact);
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
    if (state.exit) {
      state.exit.onfinish = null;
      state.exit.cancel();
      state.exit = null;
    }
    element.classList.remove('is-scanning', 'is-scan-pending', 'is-scan-resolving');
  }

  function decode(element, { duration = 1000, delay = 0, highlight } = {}) {
    if (reducedMotion.matches) return;
    const state = prepareLabel(element);
    finishDecode(element);
    const { real, effect } = state;
    const content = Array.from(real.childNodes, node => node.cloneNode(true));
    const band = highlight === 'line' ? document.createElement('span') : null;
    if (band) {
      band.className = 'scan-ink';
      const mark = document.createElement('span');
      mark.className = 'scan-mark';
      mark.append(...content);
      band.append(mark);
      effect.replaceChildren(band);
    } else {
      effect.replaceChildren(...content);
    }
    element.classList.toggle('scan-highlight', Boolean(band));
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

    if (highlight === 'window') {
      for (const run of runs) {
        run.cells = run.characters.map(() => document.createElement('span'));
        run.node.replaceWith(...run.cells);
      }
    }

    const start = performance.now() + delay;
    const windowWidth = band ? count : scrambleWidth;
    let lastCycle = -1;
    let lastFixed = -1;
    function paint(fixed, cycle, width = windowWidth) {
      for (const { node, characters, cells } of runs) {
        const values = characters.map(({ value, order }) => {
          if (order < 0 || order < fixed) return value;
          if (order >= fixed + width) return '\u00a0';
          return glyphs[(order * 11 + cycle * 7) % glyphs.length];
        });
        if (cells) {
          cells.forEach((cell, index) => {
            const { order } = characters[index];
            cell.textContent = values[index];
            cell.classList.toggle('scan-window-mark', order >= fixed && order < fixed + width);
          });
        } else {
          node.data = values.join('');
        }
      }
    }

    function update(time) {
      const progress = (time - start) / duration;
      if (progress >= 1) {
        if (!band) return finishDecode(element);
        paint(count, 0);
        state.frame = 0;
        element.classList.add('is-scan-resolving');
        state.exit = band.animate([{ translate: '0 0' }, { translate: '-110% 0' }], {
          duration: 520, easing: 'cubic-bezier(.32,.24,.18,1)', fill: 'forwards',
        });
        state.exit.onfinish = () => finishDecode(element);
        return;
      } else if (progress >= 0) {
        element.classList.remove('is-scan-pending');
        const cycle = Math.floor((time - start) / glyphInterval);
        const fixed = Math.floor(progress * count);
        if (cycle !== lastCycle || fixed !== lastFixed) {
          lastCycle = cycle;
          lastFixed = fixed;
          paint(fixed, cycle);
        }
      }
      state.frame = requestAnimationFrame(update);
    }

    paint(0, 0, delay && !band ? 0 : windowWidth);
    if (band && delay) element.classList.add('is-scan-pending');
    element.classList.add('is-scanning');
    state.frame = requestAnimationFrame(update);
  }

  function decodeLines(container, { duration = 650, delay = 0 } = {}) {
    [...container.children].forEach((line, index) => {
      decode(line, { duration, delay: delay + index * 100, highlight: 'line' });
    });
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
    decode(dialog.querySelector('[data-detail-type]'), { duration: 720, highlight: 'window' });
  }

  const soundLabel = audioButton.querySelector('span');
  const music = new window.Audio('assets/audio/workbench-loop.wav');
  music.preload = 'none';
  music.loop = true;
  music.volume = .7;
  document.querySelectorAll('.site-header nav a,.brand span,.sound > span,.contact-links > a,.back-top span').forEach(decorateLabel);
  let audio = null;
  let effectsGain = null;
  let enabled = false;
  let soundChange = 0;
  let lastHover = 0;
  const sounds = {
    hover: [1050, 665, .057, .125, 'triangle'],
    click: [860, 430, .076, .19, 'triangle'],
    select: [245, 124, .14, .24, 'triangle'],
    close: [190, 93, .14, .2, 'triangle'],
    release: [408, 137, .12, .144, 'sine']
  };

  function cue(type) {
    if (!enabled || !effectsGain || audio.state !== 'running') return;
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
    oscillator.connect(envelope).connect(effectsGain);
    oscillator.start(start);
    oscillator.stop(start + duration);
    oscillator.onended = () => envelope.disconnect();
  }

  function setSound(on) {
    enabled = on;
    audioButton.setAttribute('aria-pressed', String(enabled));
    prepareLabel(soundLabel).real.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    decode(soundLabel);
    if (effectsGain) effectsGain.gain.value = Number(enabled);
    if (!enabled) music.pause();
  }

  async function startEffects() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      if (!audio) {
        audio = new Audio();
        effectsGain = audio.createGain();
        effectsGain.connect(audio.destination);
      }
      await audio.resume();
      return audio.state === 'running';
    } catch {
      return false;
    }
  }

  audioButton.addEventListener('click', async () => {
    const change = ++soundChange;
    setSound(!enabled);
    if (!enabled) return;
    const playback = music.play().then(() => true, () => false);
    const effects = startEffects().then(ready => {
      if (ready && change === soundChange) cue('click');
      return ready;
    });
    const [playing, ready] = await Promise.all([playback, effects]);
    if (change === soundChange && !playing && !ready) setSound(false);
  });

  document.addEventListener('pointerover', event => {
    if (!enabled || event.pointerType === 'touch') return;
    const target = event.target.closest('button,a,.skill-tag');
    if (!target || target.matches('.work-thumb') || target.contains(event.relatedTarget) || performance.now() - lastHover < 68) return;
    lastHover = performance.now();
    cue('hover');
  });
  document.addEventListener('click', event => {
    const control = event.target.closest('button,a');
    if (control && control !== audioButton && !control.matches('.close-work')) cue('click');
  }, true);

  window.PortfolioUI = { lenis, reducedMotion, scrollTo, navigate, observeEntrance, setupEntrances, cue, decorateLabel, playPanelIntro, decodeLines, finishDecode };
  document.fonts.ready.then(() => {
    lenis?.resize();
    ScrollTrigger?.refresh();
  });
})();
