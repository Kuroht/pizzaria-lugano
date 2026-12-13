// A 3D pizza made with three.js (loaded on demand by pizza-3d-loader.js).
// Used in the home page banner and on the "Monte a sua pizza" page.
// If 3D isn't possible (old phone, or three.js didn't load), createPizza3d returns null
// and the page keeps its photo or 2D drawing instead.

// settings: { allowDrag, float, slice } - allowDrag and float are true/false; slice is "none",
// "loop" (lifts by itself) or "button" (lifts after setSliceLifted(true)). Old slicePull: true means "loop".
function createPizza3d(container, settings) {
  try {
    return buildPizza3d(container, settings);
  } catch (error) {
    // Never leave a half-made canvas behind: the page keeps its photo or 2D drawing.
    console.warn("3D pizza failed:", error);
    container.querySelector(".pizza-canvas")?.remove();
    return null;
  }
}

// Does the real work of createPizza3d (which only adds the safety net above).
function buildPizza3d(container, settings) {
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

  // A slice cut out of the pizza (see pizza-3d-slice.js). The looping one is skipped with reduced motion.
  const sliceMode = settings.slice || (settings.slicePull ? "loop" : "none");
  const useSlice = sliceMode === "button" || (sliceMode === "loop" && !reduceMotion);
  const { base, slice, layers, parts } = createPizzaBase(useSlice ? SLICE_ANGLE : 0);
  const toppingsGroup = new THREE.Group();
  const pizzaGroup = new THREE.Group();
  pizzaGroup.add(base, toppingsGroup);
  scene.add(pizzaGroup);
  let slicePull = null;
  if (useSlice) {
    pizzaGroup.add(slice);
    slicePull = createSlicePull(pizzaGroup, slice, sliceMode);
  }
  const thickness = createCrustThickness([...parts, { fillingGroup: toppingsGroup }]); // toppings ride up with a thick crust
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

  let isSliceLifted = false;
  const spin = setupSpin(canvas, settings.allowDrag, reduceMotion);
  const toppingMotion = createToppingMotion(toppingsGroup, slicePull, reduceMotion);

  let lastTime = performance.now();
  function renderFrame(now) {
    requestAnimationFrame(renderFrame);
    const deltaSeconds = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!isOnScreen) return;

    const seconds = now / 1000;
    pizzaGroup.rotation.y += spin.getRotationStep(deltaSeconds);
    if (isSliceLifted) pizzaGroup.rotation.y += getBestViewStep(pizzaGroup.rotation.y, deltaSeconds, reduceMotion);
    if (slicePull && !settings.float) pizzaGroup.rotation.x += getTiltStep(pizzaGroup.rotation.x, isSliceLifted, deltaSeconds, reduceMotion);
    if (settings.float && !reduceMotion) {
      // Gentle floating and wobbling for the home page banner
      pizzaGroup.position.y = Math.sin(seconds * 1.2) * 0.08;
      pizzaGroup.rotation.x = Math.sin(seconds * 0.8) * 0.06;
      pizzaGroup.rotation.z = Math.cos(seconds * 0.7) * 0.05;
    }
    if (slicePull) slicePull.update(seconds, deltaSeconds, reduceMotion);
    thickness.update(reduceMotion);
    if (slicePull && sliceMode === "button") boostCutStripes(layers, 1 + 0.8 * slicePull.getAmount()); // thicker bands while lifted
    if (steam) steam.update(seconds, pizzaGroup.position.y);
    if (!reduceMotion) lights.updateOvenGlow(seconds);
    toppingMotion.animate(now);
    fadeLayers(layers, reduceMotion);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(renderFrame);
  startDebugLog(renderer, quality, performance.now() - startTime);
  protectSlowDevices(renderer, quality);

  // Makes the pizza match a list of ingredients (see syncPizza in pizza-3d-motion.js).
  function update(keptList, extraNames) {
    syncPizza(layers, toppingsGroup, keptList, extraNames);
    thickness.setDouble(extraNames.includes("massa dupla"));
  }

  // Removes all toppings at once (used when switching to another pizza).
  function clear() {
    toppingsGroup.clear();
  }

  // Lifts or lowers the slice ("button" mode). While lifted, the pizza stops spinning by itself
  // and turns to the best view of the cut face.
  function setSliceLifted(newIsLifted) {
    if (!slicePull) return;
    isSliceLifted = newIsLifted;
    slicePull.setLifted(newIsLifted);
    spin.setAutoSpin(!newIsLifted);
  }

  return { update, clear, setSliceLifted };
}
