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
  const material = new THREE.MeshStandardMaterial({ map: colorMap, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const surface = crustTextures.surface; // three.js 0.149 uses the colour map's repeat/offset for it too
  if (surface) {
    material.bumpMap = surface;
    material.bumpScale = 0.03;
    material.roughnessMap = surface;
    material.roughness = 1; // the roughness map decides
  }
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
  const dough = new THREE.Mesh(new THREE.CircleGeometry(DOUGH_RADIUS, 32, thetaStart, thetaLength), getMaterial("#e3bd80", { roughness: 0.8 }));
  dough.rotation.x = -Math.PI / 2;
  dough.position.y = LAYER_HEIGHTS.dough;
  dough.receiveShadow = true;

  const sauceGeometry = new THREE.CircleGeometry(PIZZA_RADIUS, angleSegmentsFor(thetaLength), thetaStart, thetaLength);
  const sauce = createLayer("sauce", sauceGeometry, LAYER_HEIGHTS.sauce, createSauceMaterial(textures.sauce));
  const cheeseGeometry = createCheeseGeometry(PIZZA_RADIUS, thetaStart, thetaLength, getPizzaQuality(), textures.cheese.spots);
  const cheese = createLayer("cheese", cheeseGeometry, LAYER_HEIGHTS.cheese, createCheeseMaterial(textures.cheese));

  // Two groups, so "massa dupla" can stretch the crust upward and lift the filling (pizza-3d-thickness.js).
  const crustGroup = new THREE.Group();
  crustGroup.add(crust);
  const fillingGroup = new THREE.Group();
  fillingGroup.add(dough, sauce, cheese);
  const group = new THREE.Group();
  group.add(crustGroup, fillingGroup);
  return { group, crustGroup, fillingGroup, layers: [sauce, cheese] };
}

let cachedPizzaTextures = null;

// All the painted textures of the pizza. Painting them is the slowest part and they use a lot of
// memory, so they are made once and shared by every 3D pizza on the page.
function getPizzaTextures() {
  if (!cachedPizzaTextures) {
    const quality = getPizzaQuality();
    cachedPizzaTextures = {
      cheese: createCheeseTextures(quality), sauce: createSauceTexture(), crust: createCrustTextures(quality), wood: createWoodTexture(),
    };
  }
  return cachedPizzaTextures;
}

function createBoard(woodTexture) {
  const board = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.7, 0.12, 96),
    new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.8, envMapIntensity: 0.5 })
  );
  board.position.y = -0.1;
  board.receiveShadow = true;
  return board;
}

// Returns the board + main pizza ("base"), the lifted "slice" (or null), all sauce/cheese layers
// (they fade when removed) and "parts": the crust and filling groups of each part (for thickness).
function createPizzaBase(cutAngle) {
  const textures = getPizzaTextures();
  const base = new THREE.Group();
  base.add(createBoard(textures.wood));

  const main = createPizzaPart(cutAngle, Math.PI * 2 - cutAngle, textures);
  base.add(main.group);
  if (cutAngle === 0) return { base, slice: null, layers: main.layers, parts: [main] };

  // Cut faces on both sides of the gap, on the main pizza and on the slice.
  const slice = createPizzaPart(0, cutAngle, textures);
  addCutFaces(main, 0, -cutAngle);
  addCutFaces(slice, 0, -cutAngle);
  return { base, slice: slice.group, layers: main.layers.concat(slice.layers), parts: [main, slice] };
}
