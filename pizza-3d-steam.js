// Soft steam rising from the hot pizza (used by pizza-3d.js).
// Each wisp is a "sprite": a flat picture that always faces the camera.
// Wisps rise, grow and fade in then out, then start again from a new spot.

const STEAM_COUNT = 12;
const STEAM_PERIOD = 4.5; // seconds for one wisp to rise and disappear

// A soft white blob that fades to transparent at the edges.
function createSteamTexture() {
  const { canvas, context } = createCanvas(128, 128);
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return canvasToTexture(canvas);
}

// Puts a wisp at a new random spot above the pizza.
function moveWispToNewSpot(wisp) {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.sqrt(Math.random()) * 1.2;
  wisp.userData.startX = Math.cos(angle) * distance;
  wisp.userData.startZ = Math.sin(angle) * distance;
}

function createSteam(scene) {
  const texture = createSteamTexture();
  const wispList = [];

  for (let index = 0; index < STEAM_COUNT; index++) {
    // Each wisp has its own material because each one fades on its own.
    const material = new THREE.SpriteMaterial({ map: texture, color: 0xfff6ea, transparent: true, opacity: 0, depthWrite: false });
    const wisp = new THREE.Sprite(material);
    wisp.userData.phaseOffset = index / STEAM_COUNT; // spread the wisps out in time
    wisp.userData.lastPhase = 1;
    moveWispToNewSpot(wisp);
    scene.add(wisp);
    wispList.push(wisp);
  }

  // Moves every wisp. "baseY" is the pizza's current height (it floats in the banner).
  function update(seconds, baseY) {
    wispList.forEach((wisp) => {
      const data = wisp.userData;
      const phase = (seconds / STEAM_PERIOD + data.phaseOffset) % 1; // 0 = just started, 1 = gone

      if (phase < data.lastPhase) moveWispToNewSpot(wisp); // it looped round: start somewhere new
      data.lastPhase = phase;

      const drift = Math.sin(phase * 3 + data.phaseOffset * 10) * 0.15; // sways a little sideways
      wisp.position.set(data.startX + drift, baseY + 0.2 + phase * 2, data.startZ);
      wisp.scale.setScalar(0.5 + phase * 1.2); // grows as it rises
      wisp.material.opacity = Math.sin(phase * Math.PI) * 0.25; // fades in, then out
    });
  }

  return { update };
}
