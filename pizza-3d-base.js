// The parts of the 3D pizza that never change: wooden board, crust, dough, sauce, cheese,
// plus the lights. Used by pizza-3d.js.
// The pizza can be built in two parts (a main part and a separate slice) so the home page
// banner can lift a slice out. With cutAngle = 0 it's one whole pizza.

// The crust is made by spinning this side profile around the centre (like a potter's wheel).
// Each point is [distance from centre, height]: inner edge → puffy top → outer edge → underneath.
const crustProfile = [
  [1.78, 0.07], [1.86, 0.13], [1.95, 0.2], [2.04, 0.21], [2.12, 0.15],
  [2.16, 0.07], [2.13, 0], [2.04, -0.03], [0, -0.03],
];

// A flat textured part of a disc for the sauce or the cheese ("kind" says which).
// It can fade out when the ingredient is removed. The texture also works as a "bump map",
// giving the surface small bumps where it's lighter or darker.
function createLayer(kind, radius, y, texture, thetaStart, thetaLength) {
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    bumpMap: texture,
    bumpScale: 0.02,
    roughness: 0.45, // a little shiny, like melted cheese and oily sauce
    transparent: true,
  });
  const segments = Math.max(8, Math.ceil(64 * thetaLength / (Math.PI * 2)));
  const layer = new THREE.Mesh(new THREE.CircleGeometry(radius, segments, thetaStart, thetaLength), material);
  layer.rotation.x = -Math.PI / 2; // lay it flat
  layer.position.y = y;
  layer.receiveShadow = true;
  layer.userData.kind = kind;
  layer.userData.targetOpacity = 1;
  return layer;
}

// One part of the pizza (crust, dough, sauce, cheese) going round from thetaStart for thetaLength.
function createPizzaPart(thetaStart, thetaLength, textures) {
  // The crust texture is stretched round the part, so repeat less of it on a small slice.
  const crustTexture = textures.crust.clone();
  crustTexture.repeat.x = thetaLength / (Math.PI * 2);
  crustTexture.needsUpdate = true;

  const latheSegments = Math.max(6, Math.ceil(96 * thetaLength / (Math.PI * 2)));
  const crust = new THREE.Mesh(
    // A lathe measures its angle differently from a circle, hence the + PI/2.
    new THREE.LatheGeometry(crustProfile.map(([distance, height]) => new THREE.Vector2(distance, height)), latheSegments, Math.PI / 2 + thetaStart, thetaLength),
    new THREE.MeshStandardMaterial({ map: crustTexture, roughness: 0.85, side: THREE.DoubleSide })
  );
  crust.castShadow = true;
  crust.receiveShadow = true;

  // Plain dough under the sauce (only visible if sauce and cheese are both removed).
  const dough = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32, thetaStart, thetaLength), getMaterial("#e3bd80", { roughness: 0.8 }));
  dough.rotation.x = -Math.PI / 2;
  dough.position.y = 0.065;
  dough.receiveShadow = true;

  const sauce = createLayer("sauce", 1.86, 0.075, textures.sauce, thetaStart, thetaLength);
  const cheese = createLayer("cheese", 1.86, 0.085, textures.cheese, thetaStart, thetaLength);

  const group = new THREE.Group();
  group.add(crust, dough, sauce, cheese);
  return { group, layers: [sauce, cheese] };
}

// The inside of the pizza where it was cut: bread with a stripe of cheese on top.
// "worldAngle" is where the cut is, measured round the pizza.
function createCutFace(worldAngle) {
  const breadShape = new THREE.Shape(crustProfile.map(([distance, height]) => new THREE.Vector2(distance, height)));
  breadShape.lineTo(0, 0.065);
  const bread = makeMesh(new THREE.ShapeGeometry(breadShape), getMaterial("#f0d5a0", { roughness: 0.9, side: THREE.DoubleSide }));

  const cheeseStripe = makeMesh(new THREE.PlaneGeometry(1.76, 0.035).translate(0.88, 0.085, 0), getMaterial("#efb54e", { roughness: 0.4, side: THREE.DoubleSide }), false);

  const face = new THREE.Group();
  face.add(bread, cheeseStripe);
  face.rotation.y = -worldAngle; // turn the flat face to point along the cut
  return face;
}

function createBoard() {
  const board = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.7, 0.12, 96),
    new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.8 })
  );
  board.position.y = -0.1;
  board.receiveShadow = true;
  return board;
}

// Returns the board + main pizza ("base"), the lifted "slice" (or null) and all sauce/cheese layers.
function createPizzaBase(cutAngle) {
  const textures = { cheese: createCheeseTexture(), sauce: createSauceTexture(), crust: createCrustTexture() };
  const base = new THREE.Group();
  base.add(createBoard());

  const main = createPizzaPart(cutAngle, Math.PI * 2 - cutAngle, textures);
  base.add(main.group);
  if (cutAngle === 0) return { base, slice: null, layers: main.layers };

  // Cut faces on both sides of the gap, on the main pizza and on the slice.
  const slice = createPizzaPart(0, cutAngle, textures);
  main.group.add(createCutFace(0), createCutFace(-cutAngle));
  slice.group.add(createCutFace(0), createCutFace(-cutAngle));
  return { base, slice: slice.group, layers: main.layers.concat(slice.layers) };
}

// Warm lighting: a soft fill from above, a main light that casts shadows, an orange light
// from behind, and a flickering "oven" glow. Returns a function that makes the glow flicker.
function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x3a2416, 0.55));

  const mainLight = new THREE.DirectionalLight(0xfff0d8, 1.5);
  mainLight.position.set(3, 7, 3);
  mainLight.castShadow = true;
  const shadowSize = getPizzaQuality().shadowMapSize; // sharper shadows on strong devices
  mainLight.shadow.mapSize.set(shadowSize, shadowSize);
  // The area the shadows are calculated for (just around the pizza).
  mainLight.shadow.camera.left = -3.2;
  mainLight.shadow.camera.right = 3.2;
  mainLight.shadow.camera.top = 3.2;
  mainLight.shadow.camera.bottom = -3.2;
  mainLight.shadow.bias = -0.0008;
  mainLight.shadow.normalBias = 0.01;
  scene.add(mainLight);

  const backLight = new THREE.DirectionalLight(0xffb070, 0.7);
  backLight.position.set(-4, 3, -4);
  scene.add(backLight);

  // Like light from a wood oven just behind the pizza.
  const ovenGlow = new THREE.PointLight(0xff7a2a, 0.8, 12);
  ovenGlow.position.set(-2.5, 2.2, -2.2);
  scene.add(ovenGlow);

  // A few waves of different speeds added together look like a random flicker.
  return function flickerOvenGlow(seconds) {
    ovenGlow.intensity = 0.8 + Math.sin(seconds * 7.3) * 0.15 + Math.sin(seconds * 13.1 + 1) * 0.1 + Math.sin(seconds * 23.7 + 2) * 0.07;
  };
}
