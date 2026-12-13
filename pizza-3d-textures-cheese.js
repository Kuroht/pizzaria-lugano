// Paints the melted cheese seen from above. Spots are planned ONCE (planCheeseSpots), then
// painted into a colour map and a surface map, so both line up. Also used for the bumpy cheese mesh.
// Uses createCanvas, paintSpot, canvasToTexture from pizza-3d-textures.js and createRandom from pizza-art.js.

// Where everything on the cheese goes. x, y and radius are fractions of the canvas
// (0 to 1), so any texture size can use them. kind: "blister", "pool", "oil", "toast" (a big
// browned patch) or "hole".
function planCheeseSpots(random) {
  const spots = [];
  const hotZones = planHotZones(random);

  // Adds one spot. Blisters and toast also get 1-2 jittered, overlapping dabs, so they are not perfect circles.
  function addSpot(kind, x, y, radius) {
    spots.push({ x, y, radius, kind });
    if (kind !== "blister" && kind !== "toast") return;
    const dabCount = Math.floor(random() * 3);
    for (let dab = 0; dab < dabCount; dab++) {
      spots.push({ x: x + (random() - 0.5) * radius * 1.4, y: y + (random() - 0.5) * radius * 1.4, radius: radius * (0.4 + random() * 0.4), kind });
    }
  }

  // Browning clusters in the hot zones (mostly), with a few strays: many tiny specks, some medium, few large.
  function addBrowning(kind, count, smallest, biggest) {
    for (let index = 0; index < count; index++) {
      const [x, y] = random() < 0.75 ? pointInHotZone(hotZones, random) : pointAnywhere(random, 0.42);
      addSpot(kind, x, y, smallest + random() ** 3 * (biggest - smallest));
    }
  }
  addBrowning("toast", 9, 0.04, 0.13);
  addBrowning("blister", 110, 0.006, 0.05);
  // Pools and oil are spread evenly; holes are few.
  [["pool", 24, 0.03, 0.08, 0.42], ["oil", 16, 0.025, 0.07, 0.42], ["hole", 7, 0.012, 0.028, 0.36]].forEach(([kind, count, smallest, biggest, reach]) => {
    for (let index = 0; index < count; index++) {
      const [x, y] = pointAnywhere(random, reach);
      addSpot(kind, x, y, smallest + random() ** 2 * (biggest - smallest));
    }
  });
  return spots;
}

// 3 "hot zones" where the oven browned the cheese most: nearer the crust, not in the middle.
function planHotZones(random) {
  return Array.from({ length: 3 }, () => {
    const angle = random() * Math.PI * 2;
    const distance = 0.2 + random() * 0.17;
    return { x: 0.5 + Math.cos(angle) * distance, y: 0.5 + Math.sin(angle) * distance, spread: 0.07 + random() * 0.07 };
  });
}

// A point near the middle of a random hot zone (two random numbers added make a soft bell shape).
function pointInHotZone(zones, random) {
  const zone = zones[Math.floor(random() * zones.length)];
  return [zone.x + (random() + random() - 1) * zone.spread * 2, zone.y + (random() + random() - 1) * zone.spread * 2];
}

// A random point on the cheese disc (reach: how far from the middle at most, 0.5 = canvas edge).
function pointAnywhere(random, reach) {
  const angle = random() * Math.PI * 2;
  const distance = Math.sqrt(random()) * reach;
  return [0.5 + Math.cos(angle) * distance, 0.5 + Math.sin(angle) * distance];
}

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
  context.arc(size / 2, size / 2, size * 0.435, 0, Math.PI * 2);
  context.fill();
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
function paintCheeseSurface(spots, size) {
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "rgb(80, 85, 0)";
  context.fillRect(0, 0, size, size);
  spots.forEach((spot) => {
    const rgb = { blister: [255, 185, 0], toast: [150, 175, 0], pool: [100, 55, 0], oil: [40, 18, 0], hole: [0, 128, 0] }[spot.kind];
    paintSpot(context, spot.x * size, spot.y * size, spot.radius * size, rgb, spot.kind === "oil" ? 0.9 : 1);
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
