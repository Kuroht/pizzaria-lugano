// Paints the crust textures: leopard-spot char, blisters and flour. The colour map is always
// made; the surface map (bumps + shine) only on the "full" tier.
// Uses createCanvas, paintSpot and canvasToTexture from pizza-3d-textures.js.

// Decides WHERE the spots go, so the colour map and the surface map line up exactly.
// x and y are fractions of the canvas (y counts from the top, where the underside is).
// radius is in pixels of a 1024-wide canvas and grows with the real size.
function planCrustSpots(random) {
  const spots = [];
  for (let cluster = 0; cluster < 24; cluster++) {
    // A leopard cluster: one big dark spot with a few small ones next to it.
    const x = random();
    const y = 0.5 + random() * 0.18;
    spots.push({ x, y, radius: 12 + random() * 8, kind: "leopard" });
    const smallCount = 2 + Math.floor(random() * 3);
    for (let small = 0; small < smallCount; small++) {
      spots.push({ x: x + (random() - 0.5) * 0.03, y: y + (random() - 0.5) * 0.12, radius: 4 + random() * 4, kind: "leopard" });
    }
  }
  for (let blister = 0; blister < 40; blister++) {
    spots.push({ x: random(), y: 0.45 + random() * 0.25, radius: 5 + random() * 5, kind: "blister" });
  }
  for (let patch = 0; patch < 24; patch++) {
    spots.push({ x: random(), y: 0.4 + random() * 0.5, radius: 8 + random() * 10, kind: "flour" });
  }
  return spots;
}

// One flattened spot. The texture is stretched wider than tall on the crust, so spots are
// squashed in height to look round. Drawn 3 times (x - 1, x, x + 1) so they wrap round the seam.
function paintCrustSpot(context, size, spot, rgb, opacity) {
  const radius = spot.radius * (size.width / 1024);
  [-1, 0, 1].forEach((wrap) => {
    context.save();
    context.translate((spot.x + wrap) * size.width, spot.y * size.height);
    context.scale(1, 0.55);
    paintSpot(context, 0, 0, radius, rgb, opacity);
    context.restore();
  });
}

// Colour: baked golden gradient (top of the canvas = underneath, bottom = inner slope),
// then flour, blisters and dark leopard spots on top.
function paintCrustColor(spots, size, random) {
  const { canvas, context } = createCanvas(size.width, size.height);
  const gradient = context.createLinearGradient(0, 0, 0, size.height);
  [[0, "#c8955a"], [0.15, "#dcb27a"], [0.3, "#d49a55"], [0.5, "#bf7834"], [0.62, "#b06a2a"], [0.8, "#d6a160"], [1, "#e3bd80"]]
    .forEach(([position, color]) => gradient.addColorStop(position, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, size.width, size.height);

  spots.forEach((spot) => {
    if (spot.kind === "flour") paintCrustSpot(context, size, spot, [255, 245, 225], 0.3);
    if (spot.kind === "blister") paintCrustSpot(context, size, spot, [238, 190, 120], 0.55);
    if (spot.kind === "leopard") paintCrustSpot(context, size, spot, [45, 25, 12], 0.85);
  });
  // Fine flour dust.
  context.fillStyle = "rgba(255, 245, 225, 0.35)";
  const scale = size.width / 1024;
  for (let index = 0; index < 500; index++) {
    context.fillRect(random() * size.width, random() * size.height, (1 + random() * 1.5) * scale, (1 + random() * 1.5) * scale);
  }
  return canvas;
}

// Surface map: RED = height (bumps), GREEN = roughness. Blisters rise, char is pitted, flour is dry.
function paintCrustSurface(spots, size) {
  const { canvas, context } = createCanvas(size.width, size.height);
  context.fillStyle = "rgb(110, 210, 0)";
  context.fillRect(0, 0, size.width, size.height);
  spots.forEach((spot) => {
    if (spot.kind === "blister") paintCrustSpot(context, size, spot, [255, 200, 0], 0.9);
    if (spot.kind === "leopard") paintCrustSpot(context, size, spot, [60, 235, 0], 0.8);
    if (spot.kind === "flour") paintCrustSpot(context, size, spot, [140, 250, 0], 0.5);
  });
  return canvas;
}

// Turns the colour canvas into a texture that repeats round the crust.
function wrapRoundCrust(texture) {
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// Returns { color, surface }. surface is null when the quality has no surface maps.
function createCrustTextures(quality) {
  const random = createRandom("crust");
  const spots = planCrustSpots(random);
  const colorSize = { width: quality.crustTextureWidth, height: quality.crustTextureHeight };
  const color = wrapRoundCrust(canvasToTexture(paintCrustColor(spots, colorSize, random)));
  if (quality.surfaceTextureSize === 0) return { color, surface: null };

  const surfaceSize = { width: quality.surfaceTextureSize, height: quality.surfaceTextureSize / 4 };
  const surface = wrapRoundCrust(canvasToSurfaceTexture(paintCrustSurface(spots, surfaceSize)));
  return { color, surface };
}
