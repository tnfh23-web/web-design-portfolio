const topics = ['Web', 'UI/UX', 'Design', 'Layout', 'Motion', 'Publishing', 'Interface', 'Type', 'Branding'];
const details = ['Observe', 'Refine', 'Grid', 'Detail', 'Intent', 'Clarity', 'Precision'];
const planeSizes = [9, 6, 7];
const planeDepths = [0, -.12, .14];
const fontScales = [1, .85, .43];

function applyFont(context, size, family) {
  context.font = `400 ${size}px ${family}`;
  if ('letterSpacing' in context) context.letterSpacing = `${size * -.065}px`;
}

export function createAboutScene(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  let width, height, scaleX, scaleY, perspective, planes, gridWidth, gridHeight, gridCell;
  let cosPitch, sinPitch, cosRoll, sinRoll, rise, depth;
  const point = {};
  const across = {};
  const downward = {};

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(1_450_000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    scaleX = canvas.width / width;
    scaleY = canvas.height / height;
    perspective = height * 1.2;
    const style = getComputedStyle(canvas);
    const size = parseFloat(style.fontSize);
    const compact = width <= 760;
    const fieldWidth = width * (compact ? 3.2 : 2.28);
    const fieldHeight = height * (compact ? 2.6 : 2.82);
    gridWidth = width * (compact ? 1.65 : 1.05);
    gridHeight = height * (compact ? 1.3 : 1.28);
    gridCell = compact ? 17 : Math.min(32, width / 60);
    planes = planeSizes.map((count, index) => {
      const vocabulary = index === 2 ? details : topics;
      const glyphSize = size * fontScales[index];
      applyFont(context, glyphSize, style.fontFamily);
      const sprites = vocabulary.map(label => {
        const image = document.createElement('canvas');
        const labelWidth = Math.ceil(context.measureText(label).width + 8);
        const labelHeight = Math.ceil(glyphSize * 1.35);
        image.width = Math.ceil(labelWidth * 1.5);
        image.height = Math.ceil(labelHeight * 1.5);
        const ink = image.getContext('2d');
        ink.scale(image.width / labelWidth, image.height / labelHeight);
        applyFont(ink, glyphSize, style.fontFamily);
        ink.textAlign = 'center';
        ink.textBaseline = 'middle';
        ink.fillStyle = style.color;
        ink.fillText(label, labelWidth / 2, labelHeight / 2);
        return { image, width: labelWidth, height: labelHeight };
      });
      const labels = [];
      for (let row = 0; row < count; row++) {
        for (let column = 0; column < count; column++) {
          const x = (column + .24 + row % 3 * .16 + index * .12) / count - .5;
          const y = (row + .20 + column % 4 * .11 + index * .13) / count - .5;
          const sprite = sprites[(row * 5 + column * 2 + index * 3) % sprites.length];
          labels.push({ x: x * fieldWidth, y: y * fieldHeight, sprite, vertical: (row * 2 + column + index) % 5 === 0 });
        }
      }
      return { labels, z: planeDepths[index] * height };
    });
  }

  function project(x, y, z, result) {
    const rotatedX = x * cosRoll - y * sinRoll;
    const rotatedY = x * sinRoll + y * cosRoll;
    const distance = perspective - (rotatedY * sinPitch + z * cosPitch + depth);
    if (distance < 12) return false;
    const scale = perspective / distance;
    result.x = width / 2 + rotatedX * scale;
    result.y = height / 2 + (rotatedY * cosPitch - z * sinPitch + rise) * scale;
    result.scale = scale;
    return true;
  }

  function gridLine(x1, y1, x2, y2) {
    const clipAt = perspective - 20;
    const a = (x1 * sinRoll + y1 * cosRoll) * sinPitch + depth - cosPitch;
    const b = (x2 * sinRoll + y2 * cosRoll) * sinPitch + depth - cosPitch;
    if (a > clipAt && b > clipAt) return;
    if (a > clipAt) {
      const factor = (clipAt - b) / (a - b);
      x1 = x2 + (x1 - x2) * factor;
      y1 = y2 + (y1 - y2) * factor;
    } else if (b > clipAt) {
      const factor = (clipAt - a) / (b - a);
      x2 = x1 + (x2 - x1) * factor;
      y2 = y1 + (y2 - y1) * factor;
    }
    if (project(x1, y1, -1, point) && project(x2, y2, -1, across)) {
      context.moveTo(point.x, point.y);
      context.lineTo(across.x, across.y);
    }
  }

  function paintGrid() {
    const major = gridCell * 4;
    context.beginPath();
    for (let x = Math.ceil(-gridWidth / major) * major; x <= gridWidth; x += major) gridLine(x, -gridHeight, x, gridHeight);
    for (let y = Math.ceil(-gridHeight / major) * major; y <= gridHeight; y += major) gridLine(-gridWidth, y, gridWidth, y);
    context.strokeStyle = '#29292918';
    context.lineWidth = 1;
    context.stroke();

    const step = gridCell * 2;
    context.beginPath();
    for (let y = Math.ceil(-gridHeight / step) * step; y <= gridHeight; y += step) {
      for (let x = Math.ceil(-gridWidth / step) * step; x <= gridWidth; x += step) {
        if (project(x, y, -1, point) && point.x >= 0 && point.x <= width && point.y >= 0 && point.y <= height) {
          const dot = Math.min(2, 1.15 * point.scale);
          context.rect(point.x - dot / 2, point.y - dot / 2, dot, dot);
        }
      }
    }
    context.fillStyle = '#29292924';
    context.fill();
  }

  function paintLabels(labels, z, opacity) {
    if (opacity < .003) return;
    context.globalAlpha = opacity;
    for (const { x, y, sprite, vertical } of labels) {
      if (!project(x, y, z, point)) continue;
      const radius = Math.max(sprite.width, sprite.height) * point.scale;
      if (point.x < -radius || point.y < -radius || point.x > width + radius || point.y > height + radius) continue;
      // Approximate the projection at each word with two local axes.
      if (!project(x + (vertical ? 0 : 1), y + (vertical ? 1 : 0), z, across) ||
          !project(x - (vertical ? 1 : 0), y + (vertical ? 0 : 1), z, downward)) continue;
      context.setTransform(
        (across.x - point.x) * scaleX, (across.y - point.y) * scaleY,
        (downward.x - point.x) * scaleX, (downward.y - point.y) * scaleY,
        point.x * scaleX, point.y * scaleY,
      );
      context.drawImage(sprite.image, -sprite.width / 2, -sprite.height / 2, sprite.width, sprite.height);
    }
  }

  function draw(camera, layers) {
    if (!planes) return;
    const pitch = camera.pitch * Math.PI / 180;
    const roll = camera.roll * Math.PI / 180;
    cosPitch = Math.cos(pitch);
    sinPitch = Math.sin(pitch);
    cosRoll = Math.cos(roll);
    sinRoll = Math.sin(roll);
    rise = camera.rise;
    depth = camera.depth;

    context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    context.globalAlpha = 1;
    context.clearRect(0, 0, width, height);
    paintGrid();
    for (const index of [1, 0, 2]) {
      const { labels, z } = planes[index];
      paintLabels(labels, z, layers[index].opacity);
    }
  }

  return { resize, draw };
}
