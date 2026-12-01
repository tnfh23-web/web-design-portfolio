(() => {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const lenis = Lenis ? new Lenis({ smoothWheel: true, lerp: .08, autoRaf: !gsap }) : null;
  if (lenis && gsap) {
    if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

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
  const glyphs = 'ABCDFHJKLMNPRSTUVXZ0123456789';

  function decorateLabel(element) {
    if (!element || labels.has(element)) return;
    const original = document.createElement('span');
    const effect = document.createElement('span');
    original.textContent = element.textContent.trim();
    effect.setAttribute('aria-hidden', 'true');
    effect.className = 'scan-overlay';
    element.classList.add('scan-label');
    element.replaceChildren(original, effect);
    labels.set(element, original);
    let generation = 0;
    const control = element.closest('button,a');
    const finish = () => {
      generation++;
      element.classList.remove('is-scanning');
    };
    function scan() {
      const text = original.textContent;
      const started = performance.now();
      const key = ++generation;
      element.classList.add('is-scanning');
      function step(time) {
        if (key !== generation) return;
        const progress = Math.max(0, (time - started) / 244);
        if (progress >= 1) return finish();
        const locked = Math.floor(text.length * progress);
        const cycle = Math.floor(progress * 9);
        effect.textContent = Array.from(text, (character, index) => {
          if (index < locked || !/[A-Za-z]/.test(character)) return character;
          return glyphs[(index * 13 + cycle * 7) % glyphs.length];
        }).join('');
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    control?.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') scan(); });
    control?.addEventListener('pointerleave', finish);
    control?.addEventListener('focus', () => { if (control.matches(':focus-visible')) scan(); });
    control?.addEventListener('blur', finish);
  }

  const soundLabel = audioButton.querySelector('span');
  document.querySelectorAll('.site-header nav a,.brand span,.sound > span,.contact-links > a,.back-top span').forEach(decorateLabel);
  let audio = null;
  let enabled = false;
  let lastHover = 0;
  const sounds = {
    hover: [720, 420, .038, .033, 'triangle'],
    select: [176, 106, .13, .079, 'triangle'],
    drawer: [190, 69, .22, .065, 'sine'],
    close: [134, 72, .12, .063, 'triangle'],
    release: [310, 112, .095, .045, 'sine']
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
    labels.get(soundLabel).textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    if (!enabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio ||= new Audio();
      await audio.resume();
      cue('select');
    } catch {
      enabled = false;
      audioButton.setAttribute('aria-pressed', 'false');
      labels.get(soundLabel).textContent = 'SOUND OFF';
    }
  });

  document.addEventListener('pointerover', event => {
    if (!enabled || event.pointerType === 'touch') return;
    const target = event.target.closest('button,a,.skill-tag');
    if (!target || target.contains(event.relatedTarget) || performance.now() - lastHover < 68) return;
    lastHover = performance.now();
    cue('hover');
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.sound,.close-work,[data-open-work],.project-dialog') || !event.target.closest('button,a')) return;
    cue('select');
  });

  window.PortfolioUI = { lenis, scrollTo, navigate, observeEntrance, setupEntrances, cue, decorateLabel };
  document.fonts.ready.then(() => {
    lenis?.resize();
    ScrollTrigger?.refresh();
  });
})();
