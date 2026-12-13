// Paints the melted cheese seen from above. Spots are planned ONCE (planCheeseSpots), then
// painted into a colour map and a surface map, so both line up. Also used for the bumpy cheese mesh.
// Uses createCanvas, paintSpot, canvasToTexture from pizza-3d-textures.js, createRandom from
// pizza-art.js and planCheeseSpots from pizza-3d-cheese-spots.js.

// A round gradient with several colour stops: [[position 0-1, "css colour"], ...].
function paintGradientSpot(context, x, y, radius, stops) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  stops.forEach(([position, color]) => gradient.addColorStop(position, color));
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

// The golden cheese shape: a disc whose edge is made of many soft round dabs, so it fades
// into the sauce like melted cheese instead of having a hard, scalloped cut-out edge.
function paintCheeseShape(context, size) {
  const random = createRandom("cheese-edge");
  context.fillStyle = "#d6862a";
  context.beginPath();
  context.arc(size / 2, size / 2, size * 0.435, 0, Math.PI * 2); // 0.435: the solid disc, as a fraction of the canvas
  context.fill();
  // 220 soft dabs, from 0.41 to 0.46 of the canvas away from the middle (so across the disc's edge),
  // each 0.015 to 0.035 wide, blur the edge.
  for (let index = 0; index < 220; index++) {
    const angle = random() * Math.PI * 2;
    const distance = size * (0.41 + random() * 0.05);
    paintSpot(context, size / 2 + Math.cos(angle) * distance, size / 2 + Math.sin(angle) * distance, size * (0.015 + random() * 0.02), [214, 134, 42], 1);
  }
}

// Colour map: golden cheese, pale pools, orange oil, brown blisters (darker in the middle).
// Holes are cut out (destination-out), so the red sauce shows through.
function paintCheeseColor(spots, size) {
  const { canvas, context } = createCanvas(size, size);
  paintCheeseShape(context, size);
  context.globalCompositeOperation = "source-atop"; // paint only on top of the cheese
  spots.forEach((spot) => {
    const x = spot.x * size;
    const y = spot.y * size;
    const radius = spot.radius * size;
    if (spot.kind === "toast") paintSpot(context, x, y, radius, [130, 70, 24], 0.42);
    if (spot.kind === "pool") paintSpot(context, x, y, radius, [246, 206, 132], 0.4);
    if (spot.kind === "oil") paintSpot(context, x, y, radius, [236, 128, 36], 0.5);
    if (spot.kind === "blister") { // a darker, caramelised rim round a lighter golden middle
      paintGradientSpot(context, x, y, radius, [[0, "rgba(150,84,30,0.6)"], [0.5, "rgba(120,62,20,0.45)"], [0.78, "rgba(84,40,12,0.62)"], [1, "rgba(100,52,16,0)"]]);
    }
  });
  context.globalCompositeOperation = "destination-out";
  spots.filter((spot) => spot.kind === "hole").forEach((spot) => {
    paintGradientSpot(context, spot.x * size, spot.y * size, spot.radius * size, [[0, "rgba(0,0,0,1)"], [0.7, "rgba(0,0,0,1)"], [1, "rgba(0,0,0,0)"]]);
  });
  return canvas;
}

// Surface map: RED = height (bumpMap), GREEN = roughness (roughnessMap). Blisters are high and
// fairly rough (about 0.7), toast is matte, oil is very shiny (about 0.1), pools are glossy (0.3).
// Surface colour of each kind of spot: [height, roughness, 0] (red, green, blue).
const SURFACE_VALUES = { blister: [255, 185, 0], toast: [150, 175, 0], pool: [100, 55, 0], oil: [40, 18, 0], hole: [0, 128, 0] };

function paintCheeseSurface(spots, size) {
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "rgb(80, 85, 0)";
  context.fillRect(0, 0, size, size);
  spots.forEach((spot) => {
    paintSpot(context, spot.x * size, spot.y * size, spot.radius * size, SURFACE_VALUES[spot.kind], spot.kind === "oil" ? 0.9 : 1);
  });
  return canvas;
}

// Returns { color, surface, spots }. surface is null without surface maps; spots shape the mesh.
function createCheeseTextures(quality) {
  const spots = planCheeseSpots(createRandom("cheese"));
  const color = canvasToTexture(paintCheeseColor(spots, quality.cheeseTextureSize));
  if (quality.surfaceTextureSize === 0) return { color, surface: null, spots };
  return { color, surface: canvasToSurfaceTexture(paintCheeseSurface(spots, quality.surfaceTextureSize)), spots };
}
