const topics = ['Web', 'UI/UX', 'Design', 'Layout', 'Motion', 'Publishing', 'Interface', 'Type', 'Branding'];
const details = ['Observe', 'Refine', 'Grid', 'Detail', 'Intent', 'Clarity', 'Precision'];

// The timing is in viewport heights of scroll, with depth relative to the viewport.
const camera = [
  { at: .65, pitch: 17, roll: -4, depth: -.22 },
  { at: .98, pitch: 40, roll: -15, depth: -.56 },
  { at: 1.35, pitch: 55, roll: -32, depth: -.84 },
  { at: 1.77, pitch: 55, roll: -53, depth: -.80 },
  { at: 2.14, pitch: 39, roll: -72, depth: -.47 },
  { at: 2.45, pitch: 16, roll: -86, depth: -.03 },
  { at: 2.84, pitch: 0, roll: -90, depth: .20 },
];

export function setupAboutIntro(gsap) {
  if (!gsap || !window.ScrollTrigger) return;
  const hero = document.querySelector('.hero-sec-grid');
  const intro = document.querySelector('.about-intro');
  const view = intro.querySelector('.about-intro-view');
  const world = intro.querySelector('.about-intro-world');
  const field = intro.querySelector('.about-intro-words');
  const slogan = intro.querySelector('.about-slogan');
  const words = [...slogan.children].map(part => part.firstElementChild);
  const planes = [9, 6, 7].map((size, planeIndex) => {
    const plane = document.createElement('div');
    plane.className = 'about-word-plane';
    const vocabulary = planeIndex === 2 ? details : topics;
    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        const label = document.createElement('span');
        label.textContent = vocabulary[(row * 5 + column * 2 + planeIndex * 3) % vocabulary.length];
        label.style.left = (column + .24 + row % 3 * .16 + planeIndex * .12) / size * 100 + '%';
        label.style.top = (row + .20 + column % 4 * .11 + planeIndex * .13) / size * 100 + '%';
        if ((row * 2 + column + planeIndex) % 5 === 0) label.style.setProperty('--word-angle', '90deg');
        plane.append(label);
      }
    }
    return plane;
  });

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    intro.classList.add('is-animated');
    field.append(...planes);
    const rise = () => view.clientHeight * .12;
    gsap.timeline({
      defaults: { duration: 1, ease: 'none' },
      scrollTrigger: { trigger: intro, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
    })
      .fromTo(hero, { y: 0 }, { y: () => Math.min(106, hero.clientHeight * .14) }, 0)
      .fromTo(world, { '--world-rise': rise }, { '--world-rise': 0 }, 0)
      .fromTo(slogan, { y: rise }, { y: 0 }, 0);

    const animation = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: intro,
        start: 'top top',
        end: () => '+=' + (intro.offsetHeight - view.offsetHeight),
        scrub: .25,
        invalidateOnRefresh: true,
      },
    });

    animation.to([words[0], words[2]], {
      y: index => (index ? -1 : 1) * parseFloat(getComputedStyle(slogan).fontSize),
      opacity: 0, duration: .445,
    }, 0)
      .to(words[1], { opacity: 0, duration: .20, ease: 'power1.inOut' }, .38)
      .to(planes, { opacity: index => [1, .36, .57][index], duration: .44, ease: 'sine.inOut' }, .36)
      .to(planes, { opacity: 0, duration: .26, ease: 'sine.inOut' }, 2.45);

    let start = 0;
    for (const { at, pitch, roll, depth } of camera) {
      animation.to(world, {
        '--world-pitch': pitch,
        '--world-roll': roll,
        '--world-depth': () => depth * view.clientHeight,
        duration: at - start,
      }, start);
      start = at;
    }

    return () => {
      intro.classList.remove('is-animated');
      field.replaceChildren();
    };
  });
}
