// The ONLY list of 3D files, and the code that loads them when they are needed.
// This file must be a normal <script> tag, so document.currentScript is known.

// The folder this file lives in, so it works from the root, site-d/, site-e/ and exemplos/.
// currentScript can be null in some browsers, so the script tag is also searched by name.
const LOADER_SCRIPT = document.currentScript || [...document.scripts].find((script) => script.src.endsWith("pizza-3d-loader.js"));
const PIZZA_3D_FOLDER = LOADER_SCRIPT.src.replace(/[^/]*$/, "");
// Version 0.149 is the last with a plain (non-module) build, which also works from file://.
// three.js 0.149 only: in this version all of a material's maps share material.map's repeat and
// offset (the crust relies on it), so check that before upgrading three.
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js";

// In order: each file needs the ones before it.
const PIZZA_3D_FILES = [
  THREE_URL,
  PIZZA_3D_FOLDER + "pizza-art.js",
  PIZZA_3D_FOLDER + "pizza-3d-layout.js",
  PIZZA_3D_FOLDER + "pizza-3d-textures.js",
  PIZZA_3D_FOLDER + "pizza-3d-textures-crust.js",
  PIZZA_3D_FOLDER + "pizza-3d-cheese-spots.js",
  PIZZA_3D_FOLDER + "pizza-3d-textures-cheese.js",
  PIZZA_3D_FOLDER + "pizza-3d-textures-more-toppings.js",
  PIZZA_3D_FOLDER + "pizza-3d-shapes.js",
  PIZZA_3D_FOLDER + "pizza-3d-textures-toppings.js",
  PIZZA_3D_FOLDER + "pizza-3d-egg.js",
  PIZZA_3D_FOLDER + "pizza-3d-makers-meat.js",
  PIZZA_3D_FOLDER + "pizza-3d-makers-veg.js",
  PIZZA_3D_FOLDER + "pizza-3d-pieces.js",
  PIZZA_3D_FOLDER + "pizza-3d-crust.js",
  PIZZA_3D_FOLDER + "pizza-3d-cheese.js",
  PIZZA_3D_FOLDER + "pizza-3d-cutface.js",
  PIZZA_3D_FOLDER + "pizza-3d-thickness.js",
  PIZZA_3D_FOLDER + "pizza-3d-base.js",
  PIZZA_3D_FOLDER + "pizza-3d-melt.js",
  PIZZA_3D_FOLDER + "pizza-3d-steam.js",
  PIZZA_3D_FOLDER + "pizza-3d-slice-strings.js",
  PIZZA_3D_FOLDER + "pizza-3d-slice.js",
  PIZZA_3D_FOLDER + "pizza-3d-spin.js",
  PIZZA_3D_FOLDER + "pizza-3d-environment.js",
  PIZZA_3D_FOLDER + "pizza-3d-lights.js",
  PIZZA_3D_FOLDER + "pizza-3d-renderer.js",
  PIZZA_3D_FOLDER + "pizza-3d-motion.js",
  PIZZA_3D_FOLDER + "pizza-3d.js",
];

let pizza3dPromise = null;

// A file loaded twice would crash (its top-level const would be declared twice),
// so files already on the page (like pizza-art.js on the builder) are skipped.
// The match is exact: script tags must not carry ?v= query strings.
function isScriptOnPage(fullUrl) {
  return [...document.scripts].some((script) => script.src === fullUrl);
}

// Adds one script tag. async = false keeps the original order even though downloads run together.
function addScript(fullUrl) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = fullUrl;
    script.async = false;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// Loads every missing 3D file once. Calling it twice gives the same promise.
function loadPizza3dFiles() {
  if (!pizza3dPromise) {
    const missingFiles = PIZZA_3D_FILES.filter((fullUrl) => !isScriptOnPage(fullUrl));
    pizza3dPromise = Promise.all(missingFiles.map(addScript));
  }
  return pizza3dPromise;
}

// Resolves after the page has loaded AND the browser has a quiet moment,
// so 3D never competes with the page's own content.
function whenPageIsIdle() {
  return new Promise((resolve) => {
    // Idle time means the browser has nothing urgent left; the timeout stops it waiting forever.
    function waitForIdle() {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(resolve, { timeout: 2000 });
      } else {
        setTimeout(resolve, 300);
      }
    }
    if (document.readyState === "complete") {
      waitForIdle();
    } else {
      window.addEventListener("load", waitForIdle, { once: true });
    }
  });
}
