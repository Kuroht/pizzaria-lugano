// A 3D pizza made with three.js (loaded on demand by pizza-3d-loader.js).
// Used in the home page banner and on the "Monte a sua pizza" page.
// If 3D isn't possible (old phone, or three.js didn't load), createPizza3d returns null
// and the page keeps its photo or 2D drawing instead.

// settings: { allowDrag, float, slicePull } (each true/false)
function createPizza3d(container, settings) {
  if (typeof THREE === "undefined") return null;
  // Treat colours as normal web (sRGB) colours, so they look natural. Must be set before any materials.
  THREE.ColorManagement.legacyMode = false;
  const quality = getPizzaQuality();
  const startTime = performance.now();
  const renderer = createRenderer(quality);
  if (!renderer) return null;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = renderer.domElement;
  canvas.classList.add("pizza-canvas");
  container.appendChild(canvas);

  // Camera looks down at the pizza (on its board) at an angle.
  const scene = createScene(renderer, quality);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 5.6, 5.7); // lower and closer: the crust height and cheese shine read
  camera.lookAt(0, -0.2, 0);
  const lights = addLights(scene, quality);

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
  const toppingMotion = createToppingMotion(toppingsGroup, slicePull, reduceMotion);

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
    if (!reduceMotion) lights.updateOvenGlow(seconds);
    toppingMotion.animate(now);
    fadeLayers();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(renderFrame);
  startDebugLog(renderer, quality, performance.now() - startTime);
  protectSlowDevices(renderer, quality);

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
