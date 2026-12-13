// The pizza crust: its round, puffy shape and the lathe mesh that spins it round the pizza.
// Used by pizza-3d-base.js.

// Side profile, spun round like a potter's wheel. Each point is [distance from centre, height]:
// inner slope (0-3) -> puffy top (4-6) -> outer shoulder (7-9) -> outer side (10-12) -> underneath (13).
const CRUST_PROFILE = [
  [1.76, 0.07], [1.8, 0.11], [1.86, 0.16], [1.93, 0.2], [2.0, 0.225], [2.07, 0.225], [2.13, 0.2],
  [2.18, 0.15], [2.205, 0.09], [2.2, 0.03], [2.17, -0.005], [2.1, -0.03], [2.0, -0.035], [0, -0.035],
];
const CRUST_BASE_HEIGHT = 0.07; // the cheese level: only what is above this gets puffed up

// How puffy the crust is at an angle round the pizza (1 = normal). Three slow waves with fixed
// phases, so it only depends on the angle: the main part and the slice meet without a gap.
function crustPuff(worldAngle) {
  return 1 + 0.06 * Math.sin(3 * worldAngle + 0.7) + 0.05 * Math.sin(5 * worldAngle + 2.1) + 0.04 * Math.sin(9 * worldAngle + 4.0);
}

// The profile with the puff applied, as [distance, height] pairs (the cut face uses it too).
function crustProfileAt(worldAngle) {
  const puff = crustPuff(worldAngle);
  return CRUST_PROFILE.map(([distance, height]) => {
    if (height <= CRUST_BASE_HEIGHT) return [distance, height];
    return [distance, CRUST_BASE_HEIGHT + (height - CRUST_BASE_HEIGHT) * puff];
  });
}

// A few air bubbles in the crust: [angle, which profile point, size]. Always the same ones.
function planCrustBubbles() {
  const random = createRandom("crust-bubbles");
  return Array.from({ length: 12 }, () => ({ angle: random() * Math.PI * 2, point: 3 + random() * 6, size: 0.12 + random() * 0.15 }));
}

// How much higher a bubble pushes the crust at this angle and profile point.
function bubbleLift(bubbles, angle, point) {
  let lift = 0;
  bubbles.forEach((bubble) => {
    const angleGap = Math.atan2(Math.sin(angle - bubble.angle), Math.cos(angle - bubble.angle)); // wraps round the circle
    const distance = Math.hypot(angleGap * 2.1, (point - bubble.point) * 0.06);
    lift += 0.04 * Math.exp(-(distance * distance) / (bubble.size * bubble.size));
  });
  return lift;
}

// Moves the top vertices of the lathe up by the puff (and the bubbles). Vertices come
// one profile point after another, round and round, so the point number is index % count.
function shapeCrustVertices(geometry, useBubbles) {
  const position = geometry.attributes.position;
  const pointCount = CRUST_PROFILE.length;
  const bubbles = useBubbles ? planCrustBubbles() : [];
  for (let index = 0; index < position.count; index++) {
    const height = position.getY(index);
    if (height <= CRUST_BASE_HEIGHT) continue;
    const angle = Math.atan2(-position.getZ(index), position.getX(index)); // the lathe turns z the opposite way
    const lifted = CRUST_BASE_HEIGHT + (height - CRUST_BASE_HEIGHT) * crustPuff(angle);
    position.setY(index, lifted + bubbleLift(bubbles, angle, index % pointCount));
  }
}

// The crust mesh for one part of the pizza, going round from thetaStart for thetaLength.
function createCrustGeometry(thetaStart, thetaLength, segments) {
  const points = CRUST_PROFILE.map(([distance, height]) => new THREE.Vector2(distance, height));
  // A lathe measures its angle differently from a circle, hence the + PI/2.
  const geometry = new THREE.LatheGeometry(points, segments, Math.PI / 2 + thetaStart, thetaLength);
  shapeCrustVertices(geometry, getPizzaQuality().crustBubbles);
  geometry.computeVertexNormals();
  return geometry;
}
