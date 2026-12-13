// 3D pieces for vegetables, fruit and herbs (used by pizza-3d-pieces.js).
// Same format as pizza-3d-makers-meat.js: a count and a make() for one piece.

const vegMakers = {
  // "massa dupla" (double dough): nothing to show on top.
  none: { count: 0, make: null },

  // Pimentos: shiny curved strips, mostly red with some green.
  pepper: { count: 12, make: (random) => {
    const color = random() < 0.7 ? "#d42a1a" : "#3e8a2e";
    const material = texturedMaterial("pepper" + color, createPepperTexture, { color, roughness: 0.25 }); // charred specks
    return { object: makeMesh(sharedShape("pepper", () => makeArc(0.16, 0.03, Math.PI * 0.6).scale(1, 0.5, 1)), material), height: 0.02 };
  } },

  // Tomate fresco: round slices showing the seeds.
  tomato: { count: 7, make: () => {
    const top = texturedMaterial("tomatoSlice", createTomatoSliceTexture, { roughness: 0.3 });
    const materials = [getMaterial("#c8301c", { roughness: 0.3 }), top, top]; // skin, cut faces
    return { object: makeMesh(sharedShape("tomato", () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24)), materials), height: 0.02 };
  } },

  // Curgete: smaller slices with a dark green rim and pale centre.
  zucchini: { count: 9, make: () => {
    const top = texturedMaterial("zucchiniSlice", createZucchiniSliceTexture, { roughness: 0.4 });
    const materials = [getMaterial("#3f6b25", { roughness: 0.4 }), top, top];
    return { object: makeMesh(sharedShape("zucchini", () => new THREE.CylinderGeometry(0.13, 0.13, 0.03, 20)), materials), height: 0.02 };
  } },

  // Cogumelos: slices showing the cap and stem.
  mushroom: { count: 10, make: () => {
    const materials = [texturedMaterial("mushroomCut", createMushroomTexture, { roughness: 0.7 }), getMaterial("#8a6a4a", { roughness: 0.7 })]; // cut side, edge
    return { object: makeMesh(sharedShape("mushroom", makeMushroomSlice), materials), height: 0.005 };
  } },

  // Azeitonas: shiny black rings.
  olive: { count: 12, make: () => ({ object: makeMesh(sharedShape("olive", () => makeArc(0.065, 0.028, Math.PI * 2)), getMaterial("#1c1a17", { roughness: 0.1, envMapIntensity: 1.8 })), height: 0.03 }) },

  // Milho: lots of small yellow kernels.
  corn: { count: 30, make: () => ({ object: makeMesh(sharedShape("corn", () => new THREE.SphereGeometry(0.04, 8, 6).scale(1, 0.8, 0.85)), getMaterial("#f4c430", { roughness: 0.35 }), false), height: 0.03 }) },

  // Ananás: juicy yellow wedges.
  pineapple: { count: 12, make: () => ({ object: makeMesh(sharedShape("pineapple", makeWedge), getMaterial("#f0b81c", { roughness: 0.3, flatShading: true })), height: 0.005 }) },

  // Pêssego: thick orange crescents.
  peach: { count: 9, make: () => ({ object: makeMesh(sharedShape("peach", () => makeArc(0.12, 0.045, Math.PI * 0.7).scale(1, 0.6, 1)), getMaterial("#f6a64a", { roughness: 0.3 })), height: 0.03 }) },

  // Alcachofra: quarters with layers going from dark green outside to pale inside.
  artichoke: { count: 8, make: () => {
    const quarter = new THREE.Group();
    [["#7f9450", 0.17], ["#b2bb7e", 0.13], ["#ddd8a8", 0.09]].forEach(([color, radius], layer) => {
      const leaf = makeMesh(sharedShape("artichoke" + layer, () => makeQuarter(radius)), getMaterial(color, { roughness: 0.6, side: THREE.DoubleSide }));
      leaf.position.y = layer * 0.012; // each layer a little higher
      quarter.add(leaf);
    });
    return { object: quarter, height: 0.01 };
  } },

  // Cebola: thin pale rings.
  onion: { count: 9, make: () => ({ object: makeMesh(sharedShape("onion", () => makeArc(0.14, 0.014, Math.PI * 1.3)), getMaterial("#efe2f0", { roughness: 0.35 })), height: 0.015 }) },

  // Cenoura: lots of thin grated strips.
  carrot: { count: 25, make: () => ({ object: makeMesh(sharedShape("carrot", () => new THREE.BoxGeometry(0.22, 0.015, 0.02)), getMaterial("#f08a24", { roughness: 0.4 }), false), height: 0.01 }) },

  // Rúcula: small green leaves.
  leaf: { count: 14, make: () => ({ object: makeMesh(sharedShape("leaf", () => makeWobblyDisc(0.09, 0.5, "leaf").scale(2, 1, 0.8)), getMaterial("#3f7a2a", { side: THREE.DoubleSide })), height: 0.025 }) },

  // Orégãos (and anything not listed): many tiny dark green flakes.
  herb: { count: 70, make: () => ({ object: makeMesh(sharedShape("herb", () => new THREE.PlaneGeometry(0.03, 0.02).rotateX(-Math.PI / 2)), getMaterial("#2c4519", { side: THREE.DoubleSide }), false), height: 0.012 }) },
};
