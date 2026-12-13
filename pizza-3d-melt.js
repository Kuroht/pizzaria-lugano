// Melted cheese draped over the edges of some toppings, so they look baked in
// instead of placed on top (used by pizza-3d-pieces.js).

// Where the edge of each meltable kind is, so the cheese lands on it:
// rx/rz = half its width/depth, top = how high its top surface is,
// arc = for curved strips (pepper), how far round the curve goes.
const meltableEdges = {
  salami: { rx: 0.2, rz: 0.2, top: 0.042 },
  linguica: { rx: 0.14, rz: 0.14, top: 0.045 },
  sausage: { rx: 0.1, rz: 0.1, top: 0.035 },
  bacon: { rx: 0.22, rz: 0.05, top: 0.035 },
  prosciutto: { rx: 0.22, rz: 0.07, top: 0.035 },
  ham: { rx: 0.15, rz: 0.15, top: 0.035 },
  steak: { rx: 0.13, rz: 0.03, top: 0.018 },
  chicken: { rx: 0.05, rz: 0.045, top: 0.035 },
  mushroom: { rx: 0.15, rz: 0.12, top: 0.025 },
  pepper: { rx: 0.16, rz: 0.16, top: 0.015, arc: Math.PI * 0.6 },
  tomato: { rx: 0.16, rz: 0.16, top: 0.015 },
  zucchini: { rx: 0.12, rz: 0.12, top: 0.015 },
};

// How much lower meltable toppings sit, so they look sunk into the cheese.
const MELT_SINK = 0.012;

// Adds 1–2 small blobs of melted cheese on the piece's edge.
// Returns how much lower the piece should sit (0 for kinds that don't melt).
function addMeltedCheese(piece, kind, random) {
  const edge = meltableEdges[kind];
  if (!edge) return 0;

  const geometry = cached(geometryCache, "meltBlob", () => new THREE.SphereGeometry(0.07, 12, 8).scale(1, 0.25, 0.7));
  const material = getMaterial("#efb54e", { roughness: 0.4 });
  const blobCount = 1 + Math.floor(random() * 2);

  for (let index = 0; index < blobCount; index++) {
    // Curved strips: put the cheese on the curve. Others: just inside the edge.
    const angle = edge.arc ? random() * edge.arc : random() * Math.PI * 2;
    const edgeFactor = edge.arc ? 1 : 0.85;
    const blob = makeMesh(geometry, material, false);
    blob.position.set(Math.cos(angle) * edge.rx * edgeFactor, edge.top, Math.sin(angle) * edge.rz * edgeFactor);
    blob.rotation.y = random() * Math.PI;
    piece.add(blob); // a child of the piece, so it falls and spins with it
  }
  return MELT_SINK;
}
