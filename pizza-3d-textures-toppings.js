// Painted textures for some toppings, so similar ingredients look different
// (uses createCanvas, paintSpot, canvasToTexture and randomBetween from pizza-3d-textures.js).

// Linguiça caseira: darker and coarser than chouriço, with bits of fat and pepper.
function createLinguicaTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#6b2618";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 40; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(1.5, 3.5), [230, 180, 150], 0.85);
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(1, 3), [35, 10, 5], 0.7);
  }
  paintBakedRim(context, size);
  return canvasToTexture(canvas);
}

// Presunto: deep rose-red with a white stripe of fat along one edge.
function createProsciuttoTexture() {
  const width = 256;
  const height = 64;
  const { canvas, context } = createCanvas(width, height);
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#f3e2d8"); // fat edge
  gradient.addColorStop(0.18, "#f3e2d8");
  gradient.addColorStop(0.28, "#c24a52");
  gradient.addColorStop(1, "#a8343e");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  // Thin lighter lines of marbling.
  context.strokeStyle = "rgba(240, 200, 200, 0.35)";
  for (let index = 0; index < 12; index++) {
    const y = randomBetween(20, height);
    context.lineWidth = randomBetween(0.5, 1.5);
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(width * 0.3, y - 6, width * 0.6, y + 6, width, y);
    context.stroke();
  }
  return canvasToTexture(canvas);
}

// Gorgonzola: pale cheese with blue-green veins.
function createGorgonzolaTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#efe9d2";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 14; index++) {
    context.strokeStyle = `rgba(60, 100, 90, ${randomBetween(0.5, 0.85)})`;
    context.lineWidth = randomBetween(1, 3);
    context.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    context.moveTo(x, y);
    for (let step = 0; step < 4; step++) {
      x += randomBetween(-15, 15);
      y += randomBetween(-15, 15);
      context.lineTo(x, y);
    }
    context.stroke();
  }
  return canvasToTexture(canvas);
}

// Draws a round slice seen from above: skin ring, flesh, seeds. Used for tomato and courgette.
function paintSlice(colors, seedCount, seedDistance) {
  const size = 128;
  const middle = size / 2;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = colors.skin;
  context.fillRect(0, 0, size, size);
  context.fillStyle = colors.flesh;
  context.beginPath();
  context.arc(middle, middle, size * 0.42, 0, Math.PI * 2);
  context.fill();
  for (let index = 0; index < seedCount; index++) {
    const angle = (index / seedCount) * Math.PI * 2;
    paintSpot(context, middle + Math.cos(angle) * seedDistance, middle + Math.sin(angle) * seedDistance, 9, colors.seeds, 0.9);
  }
  paintSpot(context, middle, middle, 12, colors.core, 0.8);
  return canvasToTexture(canvas);
}

// Fresh tomato slice: red skin, lighter flesh, juicy seed pockets.
function createTomatoSliceTexture() {
  return paintSlice({ skin: "#c8301c", flesh: "#e0553a", seeds: [243, 200, 110], core: [232, 120, 80] }, 5, 28);
}

// Courgette slice: dark green skin, pale green flesh, ring of seeds.
function createZucchiniSliceTexture() {
  return paintSlice({ skin: "#3f6b25", flesh: "#d3e3ab", seeds: [184, 204, 134], core: [220, 232, 190] }, 10, 24);
}
