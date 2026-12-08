export function setupAboutIntro(gsap) {
  if (!gsap || !window.ScrollTrigger) return;
  const hero = document.querySelector('.hero-sec-grid');
  const intro = document.querySelector('.about-intro');
  const view = intro.querySelector('.about-intro-view');
  const world = intro.querySelector('.about-intro-world');
  const echoes = intro.querySelector('.about-intro-echoes');
  const slogan = intro.querySelector('.about-slogan');
  const parts = [...slogan.children];
  const words = parts.map(part => part.firstElementChild);

  function measureLine() {
    const fontSize = parseFloat(getComputedStyle(slogan).fontSize);
    const widths = parts.map(part => parseFloat(getComputedStyle(part).width));
    const gap = fontSize * .42;
    const lineWidth = widths.reduce((sum, width) => sum + width, 0) + gap * (parts.length - 1);
    const scale = Math.min(.88, view.clientWidth * .78 / lineWidth);
    let left = -lineWidth / 2;
    const x = widths.map(width => {
      const center = left + width / 2;
      left += width + gap;
      return center * scale;
    });
    const y = parts.map(part => slogan.clientHeight / 2 - parseFloat(getComputedStyle(part).top));
    return { x, y, scale };
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    intro.classList.add('is-animated');
    const approach = gsap.timeline({
      defaults: { duration: 1, ease: 'none' },
      scrollTrigger: { trigger: intro, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
    });
    approach.fromTo(hero, { y: 0 }, { y: () => Math.min(106, hero.clientHeight * .14) }, 0)
      .fromTo(world, { y: () => view.clientHeight * .12 }, { y: 0 }, 0);

    let line = measureLine();
    gsap.timeline({
      scrollTrigger: {
        trigger: intro,
        start: 'top top',
        end: () => '+=' + (intro.offsetHeight - view.offsetHeight),
        scrub: .38,
        invalidateOnRefresh: true,
        onRefreshInit: () => { line = measureLine(); },
      },
    })
      .to(words, {
        x: i => line.x[i], y: i => line.y[i], scale: () => line.scale,
        duration: .34, ease: 'power2.inOut',
      }, .15)
      .to(world, {
        rotationX: () => view.clientWidth <= 760 ? 39 : 53,
        rotationZ: () => view.clientWidth <= 760 ? -9 : -14,
        yPercent: -7, scale: 1.1, duration: .45, ease: 'sine.inOut',
      }, .55)
      .to(echoes, { opacity: 1, duration: .34, ease: 'sine.inOut' }, .62);

    return () => intro.classList.remove('is-animated');
  });
}
