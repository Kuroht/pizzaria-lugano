// Paints the 3D pizza's textures on hidden canvases, so no image files are needed.
// Each function returns a three.js texture.

// Computers get bigger, sharper textures (and shadows, see pizza-3d-base.js); phones keep
// smaller ones so they stay fast.
const IS_HIGH_QUALITY = window.matchMedia("(min-width: 900px)").matches;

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

// A random point inside a circle.
function randomPointInCircle(centerX, centerY, radius) {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.sqrt(Math.random()) * radius;
  return [centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance];
}

// Melted cheese seen from above: golden base, pale mozzarella pools, browned oven bubbles,
// and a wobbly edge. Outside the edge is transparent, so the sauce shows through.
function createCheeseTexture() {
  const size = IS_HIGH_QUALITY ? 2048 : 1024;
  const middle = size / 2;
  const { canvas, context } = createCanvas(size, size);

  // 1. The cheese shape: a circle plus small circles around it for a melted, uneven edge.
  context.fillStyle = "#e9ab45";
  context.beginPath();
  context.arc(middle, middle, size * 0.44, 0, Math.PI * 2);
  context.fill();
  for (let index = 0; index < 80; index++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = size * randomBetween(0.41, 0.45);
    context.beginPath();
    context.arc(middle + Math.cos(angle) * distance, middle + Math.sin(angle) * distance, size * randomBetween(0.02, 0.045), 0, Math.PI * 2);
    context.fill();
  }

  // From here on, paint only on top of the cheese (never outside it).
  context.globalCompositeOperation = "source-atop";
  for (let index = 0; index < 35; index++) {
    const [x, y] = randomPointInCircle(middle, middle, size * 0.42);
    paintSpot(context, x, y, size * randomBetween(0.03, 0.09), [250, 226, 168], 0.45); // pale mozzarella
  }
  for (let index = 0; index < 30; index++) {
    const [x, y] = randomPointInCircle(middle, middle, size * 0.42);
    paintSpot(context, x, y, size * randomBetween(0.02, 0.05), [230, 140, 40], 0.3); // orange oil
  }
  for (let index = 0; index < 220; index++) {
    const [x, y] = randomPointInCircle(middle, middle, size * 0.45);
    paintSpot(context, x, y, size * randomBetween(0.006, 0.022), [170, 98, 36], randomBetween(0.35, 0.85)); // browned bubbles
  }
  context.globalCompositeOperation = "source-over";
  return canvasToTexture(canvas);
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

// The crust, wrapped around the rim. Top to bottom of the canvas follows the crust's shape:
// underneath → outer side → top of the rim (darkest, charred spots) → inner slope.
function createCrustTexture() {
  const width = IS_HIGH_QUALITY ? 2048 : 1024;
  const height = IS_HIGH_QUALITY ? 512 : 256;
  const scale = width / 1024; // spots and dust grow with the canvas, so it looks the same, only sharper
  const { canvas, context } = createCanvas(width, height);

  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#c8955a");
  gradient.addColorStop(0.15, "#dcb27a");
  gradient.addColorStop(0.35, "#d49a55");
  gradient.addColorStop(0.6, "#bf7834");
  gradient.addColorStop(0.7, "#b06a2a");
  gradient.addColorStop(0.85, "#d6a160");
  gradient.addColorStop(1, "#e3bd80");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  // Charred "leopard" spots from the oven, mostly on top of the rim.
  for (let index = 0; index < 110; index++) {
    paintSpot(context, Math.random() * width, height * randomBetween(0.5, 0.82), randomBetween(3, 12) * scale, [55, 30, 14], randomBetween(0.4, 0.9));
  }
  // Flour dust.
  context.fillStyle = "rgba(255, 245, 225, 0.35)";
  for (let index = 0; index < 500; index++) {
    context.fillRect(Math.random() * width, Math.random() * height, randomBetween(1, 2.5) * scale, randomBetween(1, 2.5) * scale);
  }

  const texture = canvasToTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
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

// Chouriço slice: dark red with little specks of fat.
function createSalamiTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#9e2618";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 28; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(2, 5), [240, 190, 170], 0.9);
  }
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
  return canvasToTexture(canvas);
}
