// Plans WHERE the browning, oil, pools and holes go on the melted cheese. Planned once, then used by
// the cheese textures (pizza-3d-textures-cheese.js) and the bumpy cheese mesh (pizza-3d-cheese.js).
// Uses createRandom from pizza-art.js.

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
