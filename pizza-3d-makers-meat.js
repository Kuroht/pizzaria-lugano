// 3D pieces for meat, fish, seafood, cheese, sauce and egg (used by pizza-3d-pieces.js).
// Each entry says how many pieces go on the pizza and how to make one piece.
// make() returns { object, height }: the piece and how high it sits above the cheese.

// A shared shape, made the first time it's needed.
function sharedShape(key, make) {
  return cached(geometryCache, key, make);
}

// A material with a painted texture (painted once, then shared).
function texturedMaterial(key, paintTexture, options = {}) {
  return cached(materialCache, key, () => new THREE.MeshStandardMaterial({ map: paintTexture(), roughness: 0.5, ...options }));
}

const meatMakers = {
  // Chouriço: slices with fat specks that curl up at the edges.
  salami: { count: 9, make: () => ({ object: makeMesh(sharedShape("salami", () => makeCuppedDisc(0.21, 0.04, 0.03)), texturedMaterial("salami", createSalamiTexture, { roughness: 0.45 })), height: 0.03 }) },

  // Salsicha: small, thick coins with a darker skin.
  sausage: { count: 12, make: () => {
    const materials = [getMaterial("#8a4a30", { roughness: 0.4 }), getMaterial("#d99a78", { roughness: 0.5 }), getMaterial("#d99a78")]; // skin, cut faces
    return { object: makeMesh(sharedShape("sausage", () => new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16)), materials), height: 0.035 };
  } },

  // Linguiça caseira: darker, coarser slices, a bit smaller than chouriço.
  linguica: { count: 10, make: () => ({ object: makeMesh(sharedShape("linguica", () => makeCuppedDisc(0.15, 0.05, 0.02)), texturedMaterial("linguica", createLinguicaTexture, { roughness: 0.55 })), height: 0.035 }) },

  // Bacon: wavy strips with stripes of fat.
  bacon: { count: 8, make: () => ({ object: makeMesh(sharedShape("bacon", () => makeRibbon(0.5, 0.12, 3, 0.035)), texturedMaterial("bacon", createBaconTexture, { side: THREE.DoubleSide })), height: 0.04 }) },

  // Presunto: long, thin rose-red ribbons with a white fat edge.
  prosciutto: { count: 7, make: () => ({ object: makeMesh(sharedShape("prosciutto", () => makeRibbon(0.5, 0.16, 2.5, 0.04)), texturedMaterial("prosciutto", createProsciuttoTexture, { roughness: 0.4, side: THREE.DoubleSide })), height: 0.04 }) },

  // Fiambre: pale pink square slices with soft folds.
  ham: { count: 6, make: () => ({ object: makeMesh(sharedShape("ham", () => makeFoldedSheet(0.36)), getMaterial("#e88f88", { roughness: 0.5, side: THREE.DoubleSide })), height: 0.035 }) },

  // Carne de bife: dark grilled strips.
  steak: { count: 12, make: () => ({ object: makeMesh(sharedShape("steak", () => new THREE.BoxGeometry(0.28, 0.035, 0.07)), getMaterial("#6a3a24", { roughness: 0.55 })), height: 0.02 }) },

  // Carne de hambúrguer: small dark crumbles.
  mince: { count: 30, make: (random) => {
    const variant = Math.floor(random() * 3);
    return { object: makeMesh(sharedShape("mince" + variant, () => makeChunk(variant).scale(0.5, 0.5, 0.5)), getMaterial("#5a3322", { roughness: 0.7, flatShading: true }), false), height: 0.02 };
  } },

  // Frango: pale cubes with a golden, roasted top.
  chicken: { count: 12, make: () => {
    const side = getMaterial("#e2b88a", { roughness: 0.6 });
    const top = getMaterial("#b8752f", { roughness: 0.5 });
    return { object: makeMesh(sharedShape("chicken", () => new THREE.BoxGeometry(0.15, 0.08, 0.12)), [side, side, top, side, side, side]), height: 0.035 };
  } },

  // Atum: lots of small, flat, light flakes.
  tuna: { count: 22, make: (random) => {
    const variant = Math.floor(random() * 3);
    return { object: makeMesh(sharedShape("tuna" + variant, () => makeChunk(variant).scale(0.6, 0.4, 0.45)), getMaterial("#a8805e", { roughness: 0.6, flatShading: true }), false), height: 0.02 };
  } },

  // Anchovas: thin, slightly shiny brown-silver strips.
  anchovy: { count: 6, make: () => ({ object: makeMesh(sharedShape("anchovy", () => makeRibbon(0.3, 0.045, 2, 0.015)), getMaterial("#7d6a5a", { roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide })), height: 0.02 }) },

  // Camarão: curled shrimp.
  shrimp: { count: 8, make: () => ({ object: makeMesh(sharedShape("shrimp", () => makeArc(0.1, 0.045, Math.PI * 1.25).scale(1, 0.7, 1)), getMaterial("#f59a72", { roughness: 0.45 })), height: 0.035 }) },

  // Marisco variado: a mix of shrimp, squid rings and mussels.
  seafoodMix: { count: 12, make: (random) => {
    const pick = Math.floor(random() * 3);
    if (pick === 0) return meatMakers.shrimp.make(random);
    if (pick === 1) return { object: makeMesh(sharedShape("squidRing", () => makeArc(0.09, 0.025, Math.PI * 2)), getMaterial("#f4efe6", { roughness: 0.35 })), height: 0.028 };
    return { object: makeMesh(sharedShape("mussel", () => new THREE.SphereGeometry(0.09, 14, 10).scale(1, 0.35, 0.6)), getMaterial("#e9883f", { roughness: 0.35 })), height: 0.03 };
  } },

  // Lagosta: bigger pale pink chunks.
  lobster: { count: 8, make: (random) => {
    const variant = Math.floor(random() * 3);
    return { object: makeMesh(sharedShape("lobster" + variant, () => makeChunk(variant).scale(1.3, 1, 1.1)), getMaterial("#e8826a", { roughness: 0.45 })), height: 0.045 };
  } },

  // Delícias (surimi): sticks, orange on the outside and white inside.
  surimi: { count: 7, make: () => {
    const materials = [getMaterial("#e8502e", { roughness: 0.5 }), getMaterial("#fff3ea"), getMaterial("#fff3ea")]; // side, ends
    return { object: makeMesh(sharedShape("surimi", () => new THREE.CylinderGeometry(0.045, 0.045, 0.28, 12).rotateZ(Math.PI / 2)), materials), height: 0.045 };
  } },

  // Mozzarella (extra): soft white melted rounds.
  mozzarella: { count: 6, make: () => ({ object: makeMesh(sharedShape("mozzarella", () => new THREE.SphereGeometry(0.16, 16, 10).scale(1, 0.2, 1)), getMaterial("#fffaf0", { roughness: 0.35 })), height: 0.02 }) },

  // Gorgonzola: pale crumbles with blue-green veins.
  gorgonzola: { count: 10, make: (random) => {
    const variant = Math.floor(random() * 3);
    return { object: makeMesh(sharedShape("gorgonzola" + variant, () => makeChunk(variant).scale(0.9, 0.7, 0.9)), texturedMaterial("gorgonzola", createGorgonzolaTexture, { roughness: 0.6 })), height: 0.035 };
  } },

  // Queijo: lots of thin grated shreds.
  gratedCheese: { count: 45, make: () => ({ object: makeMesh(sharedShape("gratedCheese", () => new THREE.BoxGeometry(0.12, 0.012, 0.018)), getMaterial("#f6d36a", { roughness: 0.45 }), false), height: 0.01 }) },

  // Quatro queijos: a mix of mozzarella, gorgonzola and yellow cheese.
  fourCheese: { count: 12, make: (random) => {
    const pick = Math.floor(random() * 3);
    if (pick === 0) return meatMakers.mozzarella.make(random);
    if (pick === 1) return meatMakers.gorgonzola.make(random);
    return { object: makeMesh(sharedShape("yellowCheese", () => new THREE.SphereGeometry(0.13, 14, 10).scale(1, 0.2, 0.8)), getMaterial("#f0c048", { roughness: 0.4 })), height: 0.02 };
  } },

  // Natas: glossy white cream swirls.
  cream: { count: 7, make: () => ({ object: makeMesh(sharedShape("cream", () => makeArc(0.12, 0.022, Math.PI * 1.6)), getMaterial("#fffdf6", { roughness: 0.15 })), height: 0.022 }) },

  // Molho de tomate (as an extra): glossy red drizzles on top.
  sauceDrops: { count: 8, make: () => ({ object: makeMesh(sharedShape("sauceDrops", () => new THREE.SphereGeometry(0.15, 16, 10).scale(1, 0.08, 0.8)), getMaterial("#b83220", { roughness: 0.25 }), false), height: 0.01 }) },

  // Ovo: fried egg with a wobbly white and a shiny, slightly raised yolk.
  egg: { count: 1, make: () => {
    const egg = new THREE.Group();
    egg.add(makeMesh(sharedShape("eggWhite", () => makeWobblyDisc(0.45, 0.25, "egg")), getMaterial("#fbf8f0", { roughness: 0.3, side: THREE.DoubleSide })));
    const yolk = makeMesh(sharedShape("yolk", () => new THREE.SphereGeometry(0.15, 20, 14).scale(1, 0.5, 1)), getMaterial("#f5a20f", { roughness: 0.15 }));
    yolk.position.set(0.04, 0.01, -0.03);
    egg.add(yolk);
    return { object: egg, height: 0.01 };
  } },
};
