// A 3D pizza made with three.js (loaded from a CDN in the HTML).
// Used in the home page banner and on the "Monte a sua pizza" page.
// If 3D isn't possible (old phone, or three.js didn't load), createPizza3d returns null
// and the page keeps its photo or 2D drawing instead.

const DROP_HEIGHT = 2.5; // how far above the pizza toppings start falling
const DROP_TIME = 700; // milliseconds
const LEAVE_TIME = 300; // milliseconds
const NO_OFFSET = { x: 0, y: 0, z: 0 };

// Makes falling toppings bounce when they land (a standard easing formula).
function easeOutBounce(progress) {
  if (progress < 1 / 2.75) return 7.5625 * progress * progress;
  if (progress < 2 / 2.75) return 7.5625 * (progress -= 1.5 / 2.75) * progress + 0.75;
  if (progress < 2.5 / 2.75) return 7.5625 * (progress -= 2.25 / 2.75) * progress + 0.9375;
  return 7.5625 * (progress -= 2.625 / 2.75) * progress + 0.984375;
}

// Renderer with realistic colours and soft shadows. Returns null if the device has no WebGL.
function createRenderer() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) {
    return null;
  }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; // film-like colours, like a photo
  renderer.toneMappingExposure = 0.85; // a touch darker, so the cheese looks golden, not white
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Sharper on computers; a bit lighter on phones so they stay smooth.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_HIGH_QUALITY ? 2 : 1.5));
  return renderer;
}

// settings: { allowDrag, float, slicePull } (each true/false)
function createPizza3d(container, settings) {
  if (typeof THREE === "undefined") return null;
  // Treat colours as normal web (sRGB) colours, so they look natural. Must be set before any materials.
  THREE.ColorManagement.legacyMode = false;
  const renderer = createRenderer();
  if (!renderer) return null;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = renderer.domElement;
  canvas.classList.add("pizza-canvas");
  container.appendChild(canvas);

  // Camera looks down at the pizza (on its board) at an angle.
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 6.3, 5.6);
  camera.lookAt(0, -0.2, 0);
  const flickerOvenGlow = addLights(scene);

  // The banner pizza has a slice cut out that lifts up (see pizza-3d-slice.js).
  const useSlicePull = settings.slicePull && !reduceMotion;
  const { base, slice, layers } = createPizzaBase(useSlicePull ? SLICE_ANGLE : 0);
  const toppingsGroup = new THREE.Group();
  const pizzaGroup = new THREE.Group();
  pizzaGroup.add(base, toppingsGroup);
  scene.add(pizzaGroup);
  let slicePull = null;
  if (useSlicePull) {
    pizzaGroup.add(slice);
    slicePull = createSlicePull(pizzaGroup, slice);
  }
  const steam = reduceMotion ? null : createSteam(scene);

  // Keep the canvas square and as big as its container.
  function resize() {
    const size = container.clientWidth;
    renderer.setSize(size, size, false);
  }
  resize();
  new ResizeObserver(resize).observe(container);

  // Only draw while the pizza is on screen, to save battery.
  let isOnScreen = true;
  new IntersectionObserver((entries) => { isOnScreen = entries[0].isIntersecting; }).observe(container);

  const spin = setupSpin(canvas, settings.allowDrag, reduceMotion);
  const dropTime = reduceMotion ? 1 : DROP_TIME;
  const leaveTime = reduceMotion ? 1 : LEAVE_TIME;

  // Puts a piece at its spot at height y, moved along with the slice if it sits on it.
  function placePiece(piece, y) {
    const data = piece.userData;
    if (data.restingX === undefined) {
      data.restingX = piece.position.x;
      data.restingZ = piece.position.z;
      data.isOnSlice = slicePull ? slicePull.contains(data.restingX, data.restingZ) : false;
    }
    const offset = data.isOnSlice ? slicePull.offset : NO_OFFSET;
    piece.position.set(data.restingX + offset.x, y + offset.y, data.restingZ + offset.z);
  }

  // Moves every topping piece: falling ones drop and bounce, leaving ones rise and shrink.
  function animateToppings(now) {
    [...toppingsGroup.children].forEach((topping) => {
      const leaveStart = topping.userData.leaveStart;
      if (leaveStart) {
        const progress = Math.min((now - leaveStart) / leaveTime, 1);
        topping.children.forEach((piece) => {
          placePiece(piece, piece.userData.restingY + progress * 1.2);
          piece.scale.copy(piece.userData.baseScale).multiplyScalar(Math.max(1 - progress, 0.001));
        });
        if (progress >= 1) toppingsGroup.remove(topping);
        return;
      }
      topping.children.forEach((piece) => {
        const progress = (now - piece.userData.dropStart) / dropTime;
        piece.visible = progress >= 0;
        const landed = easeOutBounce(Math.min(Math.max(progress, 0), 1));
        placePiece(piece, piece.userData.restingY + DROP_HEIGHT * (1 - landed));
      });
    });
  }

  // Sauce and cheese slowly fade towards their target (1 = shown, 0 = removed).
  function fadeLayers() {
    layers.forEach((layer) => {
      const material = layer.material;
      material.opacity += (layer.userData.targetOpacity - material.opacity) * (reduceMotion ? 1 : 0.12);
      layer.visible = material.opacity > 0.02;
    });
  }

  let lastTime = performance.now();
  function renderFrame(now) {
    requestAnimationFrame(renderFrame);
    const deltaSeconds = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!isOnScreen) return;

    const seconds = now / 1000;
    pizzaGroup.rotation.y += spin.getRotationStep(deltaSeconds);
    if (settings.float && !reduceMotion) {
      // Gentle floating and wobbling for the home page banner
      pizzaGroup.position.y = Math.sin(seconds * 1.2) * 0.08;
      pizzaGroup.rotation.x = Math.sin(seconds * 0.8) * 0.06;
      pizzaGroup.rotation.z = Math.cos(seconds * 0.7) * 0.05;
    }
    if (slicePull) slicePull.update(seconds);
    if (steam) steam.update(seconds, pizzaGroup.position.y);
    if (!reduceMotion) flickerOvenGlow(seconds);
    animateToppings(now);
    fadeLayers();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(renderFrame);

  // Makes the pizza match a list of ingredients: new toppings drop in one after another,
  // removed ones lift away. keptList = the pizza's own ingredients still ticked.
  function update(keptList, extraNames) {
    layers.forEach((layer) => {
      const name = layer.userData.kind === "sauce" ? "molho de tomate" : "mozzarella";
      layer.userData.targetOpacity = keptList.includes(name) ? 1 : 0;
    });

    const wantedToppings = listToppings(keptList, extraNames);
    const wantedKeys = wantedToppings.map((topping) => topping.key);
    const now = performance.now();

    toppingsGroup.children.forEach((topping) => {
      if (topping.userData.leaveStart || wantedKeys.includes(topping.userData.key)) return;
      topping.userData.leaveStart = now;
    });

    let newCount = 0;
    wantedToppings.forEach((wanted) => {
      const alreadyThere = toppingsGroup.children.some(
        (topping) => topping.userData.key === wanted.key && !topping.userData.leaveStart
      );
      if (alreadyThere) return;
      toppingsGroup.add(createTopping3d(wanted.name, wanted.key, now + newCount * 150));
      newCount++;
    });
  }

  // Removes all toppings at once (used when switching to another pizza).
  function clear() {
    toppingsGroup.clear();
  }

  return { update, clear };
}
