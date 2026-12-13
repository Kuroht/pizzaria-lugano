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

// A few air bubbles in the crust: [angle, which profile point, size]. Always the same ones.
function planCrustBubbles() {
  const random = createRandom("crust-bubbles");
  return Array.from({ length: 12 }, () => ({ angle: random() * Math.PI * 2, point: 3 + random() * 6, size: 0.12 + random() * 0.15 }));
}
let cachedCrustBubbles = null; // planned once, so every call sees the same bubbles

// How much higher the bubbles push the crust at this angle and profile point.
function bubbleLift(angle, pointIndex) {
  if (!getPizzaQuality().crustBubbles) return 0; // light tier: no bubbles
  if (!cachedCrustBubbles) cachedCrustBubbles = planCrustBubbles();
  let lift = 0;
  cachedCrustBubbles.forEach((bubble) => {
    const angleGap = Math.atan2(Math.sin(angle - bubble.angle), Math.cos(angle - bubble.angle)); // wraps round the circle
    // Distance to the bubble's centre in world units: 2.1 is about the crust's radius (angle -> length),
    // 0.06 is about the gap between two profile points (point number -> length).
    const distance = Math.hypot(angleGap * 2.1, (pointIndex - bubble.point) * 0.06);
    lift += 0.04 * Math.exp(-(distance * distance) / (bubble.size * bubble.size)); // 0.04 = tallest bubble
  });
  return lift;
}

// The crust height at one profile point and angle. The lathe and the cut face both use this,
// so the bread at a cut is exactly as tall as the crust next to it.
function crustHeightAt(angle, pointIndex) {
  const height = CRUST_PROFILE[pointIndex][1];
  if (height <= CRUST_BASE_HEIGHT) return height;
  return CRUST_BASE_HEIGHT + (height - CRUST_BASE_HEIGHT) * crustPuff(angle) + bubbleLift(angle, pointIndex);
}

// The profile with the puff and bubbles applied, as [distance, height] pairs (the cut face uses it).
// "crustAngle" is the lathe's angle: atan2(-z, x), the opposite way round from the cut face's angle.
function crustProfileAt(crustAngle) {
  return CRUST_PROFILE.map(([distance], index) => [distance, crustHeightAt(crustAngle, index)]);
}

// Moves the top vertices of the lathe to their puffed height. Vertices come one profile point
// after another, round and round, so the point number is index % count.
function shapeCrustVertices(geometry) {
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const angle = Math.atan2(-position.getZ(index), position.getX(index)); // the lathe turns z the opposite way
    position.setY(index, crustHeightAt(angle, index % CRUST_PROFILE.length));
  }
}

// computeVertexNormals() treats the first and last column of a closed lathe as different
// vertices, which leaves a hairline seam. Giving both columns the same (averaged) normal hides it.
function joinSeamNormals(geometry, segments) {
  const normal = geometry.attributes.normal;
  const pointCount = CRUST_PROFILE.length;
  for (let point = 0; point < pointCount; point++) {
    const first = point;
    const last = segments * pointCount + point;
    const sumX = normal.getX(first) + normal.getX(last);
    const sumY = normal.getY(first) + normal.getY(last);
    const sumZ = normal.getZ(first) + normal.getZ(last);
    const length = Math.hypot(sumX, sumY, sumZ) || 1;
    normal.setXYZ(first, sumX / length, sumY / length, sumZ / length);
    normal.setXYZ(last, sumX / length, sumY / length, sumZ / length);
  }
}

// The crust mesh for one part of the pizza, going round from thetaStart for thetaLength.
function createCrustGeometry(thetaStart, thetaLength, segments) {
  const points = CRUST_PROFILE.map(([distance, height]) => new THREE.Vector2(distance, height));
  // A lathe measures its angle differently from a circle, hence the + PI/2.
  const geometry = new THREE.LatheGeometry(points, segments, Math.PI / 2 + thetaStart, thetaLength);
  shapeCrustVertices(geometry);
  geometry.computeVertexNormals();
  if (Math.abs(thetaLength - Math.PI * 2) < 1e-6) joinSeamNormals(geometry, segments);
  return geometry;
}
