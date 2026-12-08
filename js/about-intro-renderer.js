import { createAboutScene } from './about-intro-scene.js';

export function createAboutRenderer(canvas, requestDraw) {
  let worker;
  let scene;
  let transferred = false;
  let ready = false;
  let busy = false;
  let queued = false;
  let size;

  function releaseWorker() {
    worker?.terminate();
    worker = undefined;
    if (!transferred) return;
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
    transferred = false;
  }

  function fallback() {
    releaseWorker();
    scene = createAboutScene(canvas, () => document.createElement('canvas'));
    if (size) scene?.resize(size);
    requestDraw();
  }

  if (canvas.transferControlToOffscreen && typeof Worker === 'function') {
    try {
      worker = new Worker(new URL('./about-intro-worker.js', import.meta.url), { type: 'module' });
      const surface = canvas.transferControlToOffscreen();
      transferred = true;
      worker.onmessage = ({ data }) => {
        if (data === 'ready') {
          ready = true;
          if (size) worker.postMessage({ type: 'resize', size });
          requestDraw();
        } else if (data === 'drawn') {
          busy = false;
          if (queued) requestDraw();
          queued = false;
        } else {
          fallback();
        }
      };
      worker.onerror = fallback;
      worker.postMessage({ type: 'init', canvas: surface }, [surface]);
    } catch {
      releaseWorker();
    }
  }
  if (!worker) scene = createAboutScene(canvas, () => document.createElement('canvas'));
  if (!worker && !scene) return null;

  return {
    resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const style = getComputedStyle(canvas);
      size = {
        width, height,
        ratio: Math.min(devicePixelRatio, 1.45, Math.sqrt(1_200_000 / (width * height))),
        size: parseFloat(style.fontSize),
        family: style.fontFamily,
        color: style.color,
      };
      if (ready && worker) worker.postMessage({ type: 'resize', size });
      scene?.resize(size);
    },
    draw(camera, layers) {
      if (!size) return;
      if (worker) {
        if (!ready) return;
        if (busy) {
          queued = true;
          return;
        }
        busy = true;
        queued = false;
        const { rise, depth, pitch, roll } = camera;
        worker.postMessage({ type: 'draw', camera: { rise, depth, pitch, roll }, opacity: layers.map(layer => layer.opacity) });
      } else {
        scene?.draw(camera, layers.map(layer => layer.opacity));
      }
    },
    destroy() {
      releaseWorker();
      canvas.width = canvas.height = 1;
    },
  };
}
