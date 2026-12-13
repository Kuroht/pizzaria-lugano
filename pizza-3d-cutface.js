// The flat inside of a pizza where it was cut (used by pizza-3d-base.js for the banner/builder slice).
// Shows the bread, a stripe of sauce and a stripe of cheese.

// One thin stripe of the cut face (sauce or cheese). It gets its OWN material, because it must
// fade on its own when that ingredient is removed (getMaterial shares one material per colour).
// It reaches from the crust's inner edge to the centre, from height "bottom" to height "top".
function createCutStripe(kind, color, bottom, top) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.4, side: THREE.DoubleSide, transparent: true });
  const length = CRUST_PROFILE[0][0];
  // The plane is centred on its own height, so scaling it (boostCutStripes) grows it up and down evenly.
  const stripe = makeMesh(new THREE.PlaneGeometry(length, top - bottom).translate(length / 2, 0, 0), material, false);
  stripe.position.y = (top + bottom) / 2;
  stripe.userData.kind = kind;
  stripe.userData.isCutStripe = true;
  stripe.userData.targetOpacity = 1;
  return stripe;
}

// The inside of the pizza where it was cut: bread, with a stripe of sauce and one of cheese on top.
// "worldAngle" is where the cut is, measured round the pizza. Returns the bread and the stripes
// separately (the bread belongs to the crust group, the stripes to the filling group).
function createCutFace(worldAngle) {
  // The crust (a lathe) measures its angle the opposite way round, hence the minus sign.
  const breadShape = new THREE.Shape(crustProfileAt(-worldAngle).map(([distance, height]) => new THREE.Vector2(distance, height)));
  breadShape.lineTo(0, LAYER_HEIGHTS.dough);
  const bread = new THREE.Group();
  bread.add(makeMesh(new THREE.ShapeGeometry(breadShape), texturedMaterial("breadCrumb", createCrumbTexture, { roughness: 0.9, side: THREE.DoubleSide })));

  const sauceStripe = createCutStripe("sauce", "#a82a18", LAYER_HEIGHTS.dough, LAYER_HEIGHTS.sauce + 0.004);
  const cheeseStripe = createCutStripe("cheese", "#e5a43c", LAYER_HEIGHTS.sauce + 0.004, LAYER_HEIGHTS.sauce + 0.024);
  const stripes = new THREE.Group();
  stripes.add(sauceStripe, cheeseStripe);
  bread.rotation.y = -worldAngle; // turn the flat faces to point along the cut
  stripes.rotation.y = -worldAngle;
  return { bread, stripes, layers: [sauceStripe, cheeseStripe] };
}

// Puts both cut faces (at the two angles) onto a part of the pizza and returns the faces' fading layers.
function addCutFaces(part, firstAngle, secondAngle) {
  const faces = [createCutFace(firstAngle), createCutFace(secondAngle)];
  faces.forEach((face) => {
    part.crustGroup.add(face.bread);
    part.fillingGroup.add(face.stripes);
    part.layers.push(...face.layers);
  });
}

// While the slice is lifted, makes the sauce and cheese bands taller (a little more than real), so
// the layers can be read at a small size. boost: 1 = real size. layers: all fading layers (only stripes are changed).
function boostCutStripes(layers, boost) {
  layers.forEach((layer) => {
    if (layer.userData.isCutStripe) layer.scale.y = boost;
  });
}
