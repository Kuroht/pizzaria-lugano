// The shape of the cheese layer. Light tier: a flat disc, as always. Full tier: a disc with many
// inner rings whose height rises on blisters and on a few low mounds (under 0.006 in total,
// so toppings resting at CHEESE_TOP never float above it).

// How much the cheese rises at a point of the disc (x, y in the disc's own units, before it is laid flat).
function cheeseHeightAt(x, y, radius, blisterSpots) {
  const mounds = 0.001 * (Math.sin(x * 2.3 + 0.5) + Math.sin(y * 1.9 + 2.0)) + 0.001; // broad, low swells (0 to 0.003)
  let blisters = 0;
  blisterSpots.forEach((spot) => {
    const spotX = (2 * spot.x - 1) * radius; // canvas position -> disc position (see pizza-3d-textures-cheese.js)
    const spotY = (1 - 2 * spot.y) * radius; // the canvas counts y downwards, the disc upwards
    const size = spot.radius * radius * 2;
    blisters += 0.0028 * Math.exp(-((x - spotX) ** 2 + (y - spotY) ** 2) / (size * size));
  });
  return mounds + Math.min(blisters, 0.0028);
}

// Raises every vertex, then gives each one a normal worked out from the height around it
// (computeVertexNormals would give odd results at the middle, where many rings meet).
function raiseCheeseVertices(geometry, radius, blisterSpots) {
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const step = 0.02;
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const y = position.getY(index);
    position.setZ(index, cheeseHeightAt(x, y, radius, blisterSpots));
    const slopeX = (cheeseHeightAt(x + step, y, radius, blisterSpots) - cheeseHeightAt(x - step, y, radius, blisterSpots)) / (2 * step);
    const slopeY = (cheeseHeightAt(x, y + step, radius, blisterSpots) - cheeseHeightAt(x, y - step, radius, blisterSpots)) / (2 * step);
    const length = Math.hypot(slopeX, slopeY, 1);
    normal.setXYZ(index, -slopeX / length, -slopeY / length, 1 / length);
  }
}

// spots: the planned cheese spots (only the bigger blisters shape the mesh; tiny ones are just bump-map detail). thetaStart/thetaLength: the part of the disc.
function createCheeseGeometry(radius, thetaStart, thetaLength, quality, spots) {
  const angleSegments = Math.max(8, Math.ceil(64 * thetaLength / (Math.PI * 2)));
  if (quality.cheeseRadialSegments === 0) return new THREE.CircleGeometry(radius, angleSegments, thetaStart, thetaLength);
  // A ring from 0 to the radius has the same texture layout as a circle, but with inner vertices to lift.
  const geometry = new THREE.RingGeometry(0, radius, angleSegments, quality.cheeseRadialSegments, thetaStart, thetaLength);
  raiseCheeseVertices(geometry, radius, spots.filter((spot) => spot.kind === "blister" && spot.radius > 0.02));
  return geometry;
}
