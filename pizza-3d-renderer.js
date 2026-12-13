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

// The scene. On the "full" tier it gets room reflections, but those need a half-float render
// target, which weak or old GPUs can refuse. So a failure is not fatal: the pizza just has no
// reflections, and the exposure (and the fill light, see pizza-3d-lights.js) follow what worked.
function createScene(renderer, quality) {
  const scene = new THREE.Scene();
  if (!quality.useRoomReflections) return scene;
  try {
    addRoomReflections(renderer, scene);
    renderer.toneMappingExposure = 0.7; // the reflections add light, so a bit darker
  } catch (error) {
    console.warn("Room reflections not available, continuing without:", error);
    scene.environment = null;
  }
  return scene;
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
    const info = renderer.info;
    // One readable line (an object would only print as "Object" in some consoles).
    console.log(`[pizza 3d] tier=${quality.tier} createMs=${Math.round(createMs)} drawCalls=${info.render.calls} ` +
      `triangles=${info.render.triangles} geometries=${info.memory.geometries} textures=${info.memory.textures} ` +
      `fps=${frameCount / 2} settings=${JSON.stringify(quality)}`);
    frameCount = 0;
  }, 2000);
}

// Safety net for the "full" tier: if the first 3 seconds average over 40 ms per frame, drop to
// pixel ratio 1 (a lot fewer pixels to draw). Pauses (hidden tab) are ignored.
function protectSlowDevices(renderer, quality) {
  if (quality.tier !== "full" || renderer.getPixelRatio() <= 1) return;
  const startTime = performance.now();
  let lastTime = startTime;
  let totalFrameTime = 0;
  let frameCount = 0;
  function measureFrame(now) {
    if (now - lastTime < 1000) {
      totalFrameTime += now - lastTime;
      frameCount++;
    }
    lastTime = now;
    if (now - startTime < 3000) return requestAnimationFrame(measureFrame);
    if (frameCount > 0 && totalFrameTime / frameCount > 40) renderer.setPixelRatio(1);
  }
  requestAnimationFrame(measureFrame);
}
