// The parts of the 3D pizza that never change: wooden board, crust, dough, sauce, cheese.
// (The crust shape is in pizza-3d-crust.js, the lights in pizza-3d-lights.js.) Used by pizza-3d.js.
// The pizza can be built in two parts (a main part and a separate slice) so the home page
// banner can lift a slice out. With cutAngle = 0 it's one whole pizza.

// Material for the cheese. Full tier: a colour map plus one surface map for bumps (red) and
// shine (green). Light tier: the colour map doubles as a bump map (flat, but cheap).
function createCheeseMaterial(cheese) {
  if (!cheese.surface) {
    return new THREE.MeshStandardMaterial({ map: cheese.color, bumpMap: cheese.color, bumpScale: 0.02, roughness: 0.45, transparent: true });
  }
  return new THREE.MeshStandardMaterial({
    map: cheese.color, bumpMap: cheese.surface, bumpScale: 0.035, roughnessMap: cheese.surface, roughness: 1, envMapIntensity: 1.0, transparent: true,
  });
}

// Material for the sauce: glossy and oily, with its colour map as a small bump map.
function createSauceMaterial(sauceTexture) {
  return new THREE.MeshStandardMaterial({ map: sauceTexture, bumpMap: sauceTexture, bumpScale: 0.02, roughness: 0.35, transparent: true });
}

// A flat part of a disc for the sauce or the cheese ("kind" says which). It can fade out
// when the ingredient is removed (that is why the material is transparent).
function createLayer(kind, geometry, y, material) {
  const layer = new THREE.Mesh(geometry, material);
  layer.rotation.x = -Math.PI / 2; // lay it flat
  layer.position.y = y;
  layer.receiveShadow = true;
  layer.userData.kind = kind;
  layer.userData.targetOpacity = 1;
  return layer;
}

// The crust mesh of one part. Textures are stretched round the part, so a slice uses only its
// share of the colour map: repeat for the share, offset for where the part starts.
function createCrust(thetaStart, thetaLength, crustTextures) {
  const colorMap = crustTextures.color.clone();
  colorMap.repeat.x = thetaLength / (Math.PI * 2);
  colorMap.offset.x = thetaStart / (Math.PI * 2);
  colorMap.needsUpdate = true;
  const surface = crustTextures.surface; // three.js 0.149 uses the colour map's repeat/offset for it too
  const material = new THREE.MeshStandardMaterial({
    map: colorMap, roughness: surface ? 1 : 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4,
    ...(surface ? { bumpMap: surface, bumpScale: 0.03, roughnessMap: surface } : {}),
  });
  const segments = Math.max(6, Math.ceil(getPizzaQuality().crustSegments * thetaLength / (Math.PI * 2)));
  const crust = new THREE.Mesh(createCrustGeometry(thetaStart, thetaLength, segments), material);
  crust.castShadow = true;
  crust.receiveShadow = true;
  return crust;
}

// One part of the pizza (crust, dough, sauce, cheese) going round from thetaStart for thetaLength.
function createPizzaPart(thetaStart, thetaLength, textures) {
  const crust = createCrust(thetaStart, thetaLength, textures.crust);

  // Plain dough under the sauce (only visible if sauce and cheese are both removed).
  const dough = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32, thetaStart, thetaLength), getMaterial("#e3bd80", { roughness: 0.8 }));
  dough.rotation.x = -Math.PI / 2;
  dough.position.y = 0.065;
  dough.receiveShadow = true;

  const sauceGeometry = new THREE.CircleGeometry(1.86, Math.max(8, Math.ceil(64 * thetaLength / (Math.PI * 2))), thetaStart, thetaLength);
  const sauce = createLayer("sauce", sauceGeometry, 0.075, createSauceMaterial(textures.sauce));
  const cheeseGeometry = createCheeseGeometry(1.86, thetaStart, thetaLength, getPizzaQuality(), textures.cheese.spots);
  const cheese = createLayer("cheese", cheeseGeometry, 0.085, createCheeseMaterial(textures.cheese));

  const group = new THREE.Group();
  group.add(crust, dough, sauce, cheese);
  return { group, layers: [sauce, cheese] };
}

// The inside of the pizza where it was cut: bread with a stripe of cheese on top.
// "worldAngle" is where the cut is, measured round the pizza.
function createCutFace(worldAngle) {
  const breadShape = new THREE.Shape(crustProfileAt(worldAngle).map(([distance, height]) => new THREE.Vector2(distance, height)));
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
    new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.8, envMapIntensity: 0.5 })
  );
  board.position.y = -0.1;
  board.receiveShadow = true;
  return board;
}

// Returns the board + main pizza ("base"), the lifted "slice" (or null) and all sauce/cheese layers.
function createPizzaBase(cutAngle) {
  const quality = getPizzaQuality();
  const textures = { cheese: createCheeseTextures(quality), sauce: createSauceTexture(), crust: createCrustTextures(quality) };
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
