import { createAboutScene } from './about-intro-scene.js';

let scene;
self.onmessage = async ({ data }) => {
  const { type, canvas, size, camera, opacity } = data;
  try {
    if (type === 'init') {
      const source = new URL('../assets/fonts/JetBrainsMono-Regular.ttf', import.meta.url);
      const font = new FontFace('JetBrains Mono', `url(${source.href})`);
      self.fonts.add(await font.load());
      scene = createAboutScene(canvas, () => new OffscreenCanvas(1, 1));
      if (!scene) throw new Error('Canvas rendering context unavailable');
      self.postMessage('ready');
    } else if (type === 'resize') {
      scene.resize(size);
    } else if (type === 'draw') {
      scene.draw(camera, opacity);
      self.postMessage('drawn');
    }
  } catch {
    self.postMessage('unavailable');
  }
};
