import { createAboutScene } from './about-intro-scene.js';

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
  const canvas = intro.querySelector('.about-intro-canvas');
  const slogan = intro.querySelector('.about-slogan');
  const words = [...slogan.children].map(part => part.firstElementChild);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const scene = createAboutScene(canvas);
    if (!scene) return;
    intro.classList.add('is-animated');
    const viewState = { rise: 0, depth: 0, pitch: 0, roll: 0 };
    const layers = [{ opacity: 0 }, { opacity: .075 }, { opacity: 0 }];
    let frame = 0;
    let visible = false;
    let active = true;

    function requestDraw() {
      if (!visible || frame || !active) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (visible && active) scene.draw(viewState, layers);
      });
    }

    function resizeScene() {
      if (!active) return;
      scene.resize();
      requestDraw();
    }

    const resize = new ResizeObserver(resizeScene);
    resize.observe(view);
    document.fonts.ready.then(resizeScene);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      requestDraw();
    });
    visibility.observe(view);

    const rise = () => view.clientHeight * .12;
    gsap.timeline({
      defaults: { duration: 1, ease: 'none' },
      onUpdate: requestDraw,
      scrollTrigger: { trigger: intro, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
    })
      .fromTo(hero, { y: 0 }, { y: () => Math.min(106, hero.clientHeight * .14) }, 0)
      .fromTo(viewState, { rise }, { rise: 0 }, 0)
      .fromTo(slogan, { y: rise }, { y: 0 }, 0);

    const animation = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: requestDraw,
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
      .to(layers, { opacity: index => [1, .36, .57][index], duration: .44, ease: 'sine.inOut' }, .36)
      .to(layers, { opacity: index => [.23, .08, .13][index], duration: .39, ease: 'sine.inOut' }, 2.45);

    let start = 0;
    for (const { at, pitch, roll, depth } of camera) {
      animation.to(viewState, {
        pitch,
        roll,
        depth: () => depth * view.clientHeight,
        duration: at - start,
      }, start);
      start = at;
    }

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      intro.classList.remove('is-animated');
      canvas.width = canvas.height = 1;
    };
  });
}
