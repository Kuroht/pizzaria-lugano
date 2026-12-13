// The lights of the 3D pizza (used by pizza-3d.js): a soft fill from above, a main light that
// casts shadows, an orange light from behind, and a flickering "oven" glow.

// With room reflections (scene.environment) the room already lights the pizza a little, so the fill light is lower.
const FILL_LIGHT_WITH_REFLECTIONS = 0.25;
const FILL_LIGHT_WITHOUT_REFLECTIONS = 0.55;

// The main light, the only one that casts shadows. Its shadow map is sharper on strong devices.
function createMainLight(quality) {
  const mainLight = new THREE.DirectionalLight(0xffe2b8, 1.9);
  mainLight.position.set(3, 7, 3);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
  // The area the shadows are calculated for (just around the pizza).
  mainLight.shadow.camera.left = -3.2;
  mainLight.shadow.camera.right = 3.2;
  mainLight.shadow.camera.top = 3.2;
  mainLight.shadow.camera.bottom = -3.2;
  mainLight.shadow.bias = -0.0008;
  mainLight.shadow.normalBias = 0.01;
  return mainLight;
}

// Adds all the lights. Returns { updateOvenGlow(seconds, amount) }: call it every frame.
// amount: 1 = normal glow, 0 = off, more = stronger (for a hotter oven). Not used yet: a later
// phase will turn the glow up and down with it.
function addLights(scene, quality) {
  const fillLight = scene.environment ? FILL_LIGHT_WITH_REFLECTIONS : FILL_LIGHT_WITHOUT_REFLECTIONS;
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x3a2416, fillLight));
  scene.add(createMainLight(quality));

  const backLight = new THREE.DirectionalLight(0xffb070, 0.7);
  backLight.position.set(-4, 3, -4);
  scene.add(backLight);

  // Like light from a wood oven just behind the pizza.
  const ovenGlow = new THREE.PointLight(0xff7a2a, 0.8, 12);
  ovenGlow.position.set(-2.5, 2.2, -2.2);
  scene.add(ovenGlow);

  // A few waves of different speeds added together look like a random flicker.
  function updateOvenGlow(seconds, amount = 1) {
    const flicker = 0.8 + Math.sin(seconds * 7.3) * 0.15 + Math.sin(seconds * 13.1 + 1) * 0.1 + Math.sin(seconds * 23.7 + 2) * 0.07;
    ovenGlow.intensity = flicker * amount;
  }
  return { updateOvenGlow };
}
