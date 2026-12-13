// The fried egg topping: a softly domed white with a frilly, lightly browned edge, and a glossy yolk.
// Used by pizza-3d-makers-meat.js. Uses sharedShape/texturedMaterial from the makers files.

const EGG_WHITE_RADIUS = 0.45;

// How far the egg's outline sticks out at an angle (1 = round). Soft, irregular waves.
function eggOutline(angle) {
  return 1 + 0.12 * Math.sin(3 * angle + 0.4) + 0.08 * Math.sin(5 * angle + 1.9) + 0.04 * Math.sin(8 * angle + 3.1);
}

// A disc with a few rings, so the middle can rise (thicker yolk side) and the edge can ripple a little.
// The UVs are made before the outline is bent, so the texture's browned rim always follows the edge.
function makeEggWhiteGeometry() {
  const geometry = new THREE.RingGeometry(0, EGG_WHITE_RADIUS, 28, 4);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const y = position.getY(index);
    const angle = Math.atan2(y, x);
    const edgeAmount = Math.hypot(x, y) / EGG_WHITE_RADIUS; // 0 in the middle, 1 at the edge
    const frill = 0.006 * Math.sin(angle * 14) * edgeAmount ** 3;
    position.setXYZ(index, x * eggOutline(angle), y * eggOutline(angle), 0.012 + 0.03 * (1 - edgeAmount ** 2) + frill);
  }
  geometry.computeVertexNormals();
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// White with a golden-brown, speckled edge, like an egg fried in oil.
function createEggWhiteTexture() {
  const size = 128;
  const random = createRandom("egg-white");
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#fdfaf2";
  context.fillRect(0, 0, size, size);
  const rim = context.createRadialGradient(size / 2, size / 2, size * 0.32, size / 2, size / 2, size * 0.5);
  rim.addColorStop(0, "rgba(222, 170, 80, 0)");
  rim.addColorStop(1, "rgba(214, 150, 60, 0.75)");
  context.fillStyle = rim;
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 30; index++) {
    const angle = random() * Math.PI * 2;
    paintSpot(context, size / 2 + Math.cos(angle) * size * 0.43, size / 2 + Math.sin(angle) * size * 0.43, 2 + random() * 4, [170, 100, 40], 0.6);
  }
  return canvasToTexture(canvas);
}

// The whole egg: glossy white plus a raised, shiny yolk.
function createEggPiece() {
  const egg = new THREE.Group();
  const whiteMaterial = texturedMaterial("eggWhite", createEggWhiteTexture, { roughness: 0.18, envMapIntensity: 1.3, side: THREE.DoubleSide });
  egg.add(makeMesh(sharedShape("eggWhite", makeEggWhiteGeometry), whiteMaterial));
  const yolk = makeMesh(sharedShape("yolk", () => new THREE.SphereGeometry(0.15, 20, 14).scale(1, 0.55, 1)), getMaterial("#f5a20f", { roughness: 0.08, envMapIntensity: 1.5 }));
  yolk.position.set(0.04, 0.035, -0.03); // sits on top of the thicker middle of the white
  egg.add(yolk);
  return { object: egg, height: -0.01 }; // the white is 0.012 thick at its rim, so lower it: the rim then touches the cheese
}
