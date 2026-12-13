// Paints the 3D pizza's textures on hidden canvases, so no image files are needed.
// Each function returns a three.js texture.

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext("2d") };
}

function canvasToTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = 4;
  return texture;
}

// For surface maps (bumps and shine): they hold numbers, not colours, so they keep
// three.js's default linear encoding (NOT sRGB).
function canvasToSurfaceTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

// A soft round spot that fades out at the edge. rgb is [red, green, blue].
function paintSpot(context, x, y, radius, rgb, opacity) {
  const [red, green, blue] = rgb;
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${red},${green},${blue},${opacity})`);
  gradient.addColorStop(1, `rgba(${red},${green},${blue},0)`);
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

// Tomato sauce: red with darker and lighter blotches.
function createSauceTexture() {
  const size = 512;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#9c2616";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 80; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(8, 30), [120, 22, 12], 0.5);
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(6, 20), [225, 85, 50], 0.4);
  }
  return canvasToTexture(canvas);
}

// Wooden serving board with wavy grain lines.
function createWoodTexture() {
  const size = 1024;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#7a4a28";
  context.fillRect(0, 0, size, size);

  for (let index = 0; index < 170; index++) {
    const y = Math.random() * size;
    const isDark = Math.random() < 0.6;
    context.strokeStyle = isDark ? `rgba(60, 32, 14, ${randomBetween(0.1, 0.35)})` : `rgba(190, 130, 80, ${randomBetween(0.08, 0.25)})`;
    context.lineWidth = randomBetween(1, 4);
    const waveSize = randomBetween(3, 12);
    const waveLength = randomBetween(80, 220);
    context.beginPath();
    for (let x = 0; x <= size; x += 8) {
      context.lineTo(x, y + Math.sin(x / waveLength) * waveSize);
    }
    context.stroke();
  }
  return canvasToTexture(canvas);
}

// Darkens the edge of a round slice (the oven crisps and browns the rim of cured meat).
function paintBakedRim(context, size) {
  const gradient = context.createRadialGradient(size / 2, size / 2, size * 0.3, size / 2, size / 2, size * 0.5);
  gradient.addColorStop(0, "rgba(50, 12, 6, 0)");
  gradient.addColorStop(1, "rgba(50, 12, 6, 0.75)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
}

// Chouriço slice: dark red with little specks of fat.
function createSalamiTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#9e2618";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 28; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(2, 5), [240, 190, 170], 0.9);
  }
  paintBakedRim(context, size);
  return canvasToTexture(canvas);
}

// Bacon: stripes of meat and fat along its length, with some browned bits.
function createBaconTexture() {
  const width = 256;
  const height = 64;
  const { canvas, context } = createCanvas(width, height);
  context.fillStyle = "#a3352d";
  context.fillRect(0, 0, width, height);
  context.fillStyle = "#f1d3c2";
  [10, 30, 50].forEach((stripeY) => {
    context.beginPath();
    for (let x = 0; x <= width; x += 8) context.lineTo(x, stripeY + Math.sin(x / 25) * 3);
    for (let x = width; x >= 0; x -= 8) context.lineTo(x, stripeY + 7 + Math.sin(x / 30) * 2);
    context.fill();
  });
  for (let index = 0; index < 20; index++) {
    paintSpot(context, Math.random() * width, Math.random() * height, randomBetween(4, 10), [110, 45, 25], 0.5);
  }
  // Crisp, browned edges along both long sides and at the ends.
  const edge = context.createLinearGradient(0, 0, 0, height);
  edge.addColorStop(0, "rgba(90, 38, 14, 0.7)");
  edge.addColorStop(0.2, "rgba(90, 38, 14, 0)");
  edge.addColorStop(0.8, "rgba(90, 38, 14, 0)");
  edge.addColorStop(1, "rgba(90, 38, 14, 0.7)");
  context.fillStyle = edge;
  context.fillRect(0, 0, width, height);
  return canvasToTexture(canvas);
}
