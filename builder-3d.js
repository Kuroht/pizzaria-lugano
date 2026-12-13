// Upgrades the builder's 2D pizza to 3D once the page is loaded and idle.
// The 2D drawing is shown first, so the choices work at once. If 3D fails, 2D simply stays.

// Removes a canvas that a failed upgrade may have left behind.
function removeLeftoverCanvas() {
  artElement.querySelector(".pizza-canvas")?.remove();
}

// Runs after the 3D pizza's first frame. Waiting for that frame matters: the first render
// compiles the shaders and can freeze the page for a moment, which would eat the 700 ms
// drop animation. The 2D drawing stays under the canvas until the fade-in is done.
function finishUpgrade(pizza) {
  const { keptList, chosenExtras } = readChoices();
  pizza3d = pizza;
  artElement.parentElement.classList.add("is-3d"); // shows the "drag to rotate" hint
  drawPizza(keptList, chosenExtras); // a fresh 3D pizza has no toppings, so they all drop in
  setupSliceButton(pizza); // shows the "see inside" button (builder-slice-button.js)

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const removeSvg = () => artElement.querySelector(".pizza-art")?.remove();
  if (reduceMotion) {
    removeSvg();
  } else {
    setTimeout(removeSvg, 400); // same length as the canvas fade-in in the CSS
  }
}

// Creates the 3D pizza on top of the 2D drawing. On any failure nothing is half-changed.
function showPizza3d() {
  let pizza = null;
  try {
    pizza = createPizza3d(artElement, { allowDrag: true, float: false, slice: "button" });
  } catch (error) {
    console.warn("3D pizza failed, keeping the 2D drawing:", error);
  }
  if (!pizza) {
    removeLeftoverCanvas(); // createPizza3d has no way to stop its loop, so at least remove the canvas
    return;
  }
  requestAnimationFrame(() => finishUpgrade(pizza));
}

// Waits for the page to be idle, then checks the device (the WebGL test is done only now,
// not while the page is loading), loads the files, and upgrades.
function startBuilder3d() {
  whenPageIsIdle()
    .then(() => {
      if (getPizzaQuality().tier === "none") return null;
      return loadPizza3dFiles().then(showPizza3d);
    })
    .catch((error) => console.warn("3D pizza not loaded, keeping the 2D drawing:", error));
}
