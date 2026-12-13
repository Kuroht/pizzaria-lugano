// The three.js renderer for the 3D pizza, plus an optional debug log (?debug3d=1).

// Renderer with realistic colours and soft shadows. Returns null if the device has no WebGL.
function createRenderer(quality) {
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
  // The pixel ratio cap comes from the quality tier: lower on weak devices so they stay smooth.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.maxPixelRatio));
  return renderer;
}

// For testing only: every 2 seconds, prints what the 3D pizza costs the device.
function startDebugLog(renderer, quality, createMs) {
  if (new URLSearchParams(window.location.search).get("debug3d") !== "1") return;
  let frameCount = 0;
  // Counts drawn frames; the log below turns the count into frames per second.
  function countFrame() {
    frameCount++;
    requestAnimationFrame(countFrame);
  }
  countFrame();
  setInterval(() => {
    console.log("[pizza 3d]", {
      tier: quality.tier,
      settings: quality,
      createMs: Math.round(createMs),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      memory: renderer.info.memory,
      fps: frameCount / 2,
    });
    frameCount = 0;
  }, 2000);
}
