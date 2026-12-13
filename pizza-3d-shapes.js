// Shapes and materials for the 3D toppings (used by pizza-3d-pieces.js).
// Shapes and materials are made once and shared by every piece, which keeps things fast.

const geometryCache = new Map();
const materialCache = new Map();

// Makes something the first time it's asked for, then returns the same one every time after.
function cached(cache, key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

// A material of one colour. "options" can change roughness (low = shiny), sides, etc.
function getMaterial(color, options = {}) {
  const key = color + JSON.stringify(options);
  return cached(materialCache, key, () => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...options }));
}

// A mesh that casts and receives shadows (tiny pieces skip casting, to save work).
function makeMesh(geometry, material, castsShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = castsShadow;
  mesh.receiveShadow = true;
  return mesh;
}

// A round slice whose edges curl up a little, like chouriço in the oven.
function makeCuppedDisc(radius, thickness, cup) {
  const geometry = new THREE.CylinderGeometry(radius, radius, thickness, 24);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const z = position.getZ(index);
    position.setY(index, position.getY(index) + ((x * x + z * z) / (radius * radius)) * cup);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A flat wavy ribbon, like bacon, ham or an anchovy.
function makeRibbon(length, width, waves, waveHeight) {
  const geometry = new THREE.PlaneGeometry(length, width, 16, 1);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    position.setY(index, Math.sin((position.getX(index) / length) * Math.PI * waves) * waveHeight);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A curved piece lying flat: part of a ring (pepper strip, shrimp, onion).
function makeArc(radius, thickness, angle) {
  const geometry = new THREE.TorusGeometry(radius, thickness, 8, 18, angle);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

// A lumpy chunk (pineapple, chicken, tuna...). Corners are pushed in or out a bit.
// The push depends only on the corner's position, so shared corners stay joined.
function makeChunk(variant) {
  const geometry = new THREE.DodecahedronGeometry(0.09, 0);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const noise = Math.sin(x * 129.9 + y * 782.3 + z * 377.1 + variant * 11.7) * 43758.5;
    const push = 0.8 + (noise - Math.floor(noise)) * 0.4;
    position.setXYZ(index, x * push, y * push * 0.6, z * push);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A mushroom slice seen from above: round cap with a stem, cut thin.
function makeMushroomSlice() {
  const shape = new THREE.Shape();
  shape.moveTo(0.18, 0);
  shape.absarc(0, 0, 0.18, 0, Math.PI, false); // the cap
  shape.lineTo(-0.06, 0);
  shape.lineTo(-0.07, -0.16); // the stem
  shape.lineTo(0.07, -0.16);
  shape.lineTo(0.06, 0);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false, curveSegments: 10 });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// A flat round shape with an uneven edge (egg white, leaves).
function makeWobblyDisc(radius, wobble, seedText) {
  const segments = 28;
  const geometry = new THREE.CircleGeometry(radius, segments);
  const random = createRandom(seedText);
  const edgeFactors = Array.from({ length: segments }, () => 1 + (random() - 0.5) * wobble);
  const position = geometry.attributes.position;
  // Vertex 0 is the centre; the rest go round the edge (the last one repeats the first).
  for (let index = 1; index < position.count; index++) {
    const factor = edgeFactors[(index - 1) % segments];
    position.setXY(index, position.getX(index) * factor, position.getY(index) * factor);
  }
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// A square slice with soft folds, like a slice of fiambre lying on the pizza.
function makeFoldedSheet(size) {
  const geometry = new THREE.PlaneGeometry(size, size, 8, 8);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index) / size;
    const z = position.getZ(index) / size;
    position.setY(index, Math.sin(x * Math.PI * 1.5) * 0.03 + Math.sin(z * Math.PI) * 0.015);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A thick wedge, like a pineapple chunk (a flat shape given some thickness).
function makeWedge() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.15, 0);
  shape.lineTo(0.11, 0.1);
  shape.lineTo(0.03, 0.1);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
  geometry.translate(-0.075, -0.05, 0); // centre it
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// A quarter circle lying flat (one layer of an artichoke heart).
function makeQuarter(radius) {
  const geometry = new THREE.CircleGeometry(radius, 10, 0, Math.PI / 2);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}
