// Decides how detailed the 3D pizza is, in ONE place. No three.js needed here.
// "light" = today's phone numbers (and cost). "full" = today's computer numbers plus the extras:
// surfaceTextureSize = bump/shine map size (0 = none), useRoomReflections = shiny reflections,
// cheeseRadialSegments = rings in the bumpy cheese mesh (0 = flat disc), crustSegments = crust
// smoothness, crustBubbles = air bubbles in the crust.
const LIGHT_SETTINGS = {
  cheeseTextureSize: 1024, crustTextureWidth: 1024, crustTextureHeight: 256, shadowMapSize: 1024, maxPixelRatio: 1.5,
  surfaceTextureSize: 0, useRoomReflections: false, cheeseRadialSegments: 0, crustSegments: 96, crustBubbles: false,
};
const PIZZA_QUALITY_SETTINGS = {
  light: LIGHT_SETTINGS,
  // A strong phone: the light textures, plus small surface maps and the reflections.
  fullSmallScreen: { ...LIGHT_SETTINGS, surfaceTextureSize: 512, useRoomReflections: true, cheeseRadialSegments: 24, crustBubbles: true },
  full: {
    cheeseTextureSize: 2048, crustTextureWidth: 2048, crustTextureHeight: 512, shadowMapSize: 2048, maxPixelRatio: 2,
    surfaceTextureSize: 1024, useRoomReflections: true, cheeseRadialSegments: 40, crustSegments: 192, crustBubbles: true,
  },
};

let cachedPizzaQuality = null;

// Checks if this device can make a WebGL context, then frees it right away.
// With failIfMajorPerformanceCaveat the browser refuses slow software rendering.
function canUseWebgl(options) {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl", options) || canvas.getContext("experimental-webgl", options);
    if (!context) return false;
    const loseContext = context.getExtension("WEBGL_lose_context");
    if (loseContext) loseContext.loseContext();
    return true;
  } catch (error) {
    return false;
  }
}

// Collects the facts about the device. Values the browser doesn't know (Safari) stay undefined.
function readDeviceInfo() {
  const connection = navigator.connection || {};
  const hasWebgl = canUseWebgl({});
  return {
    saveData: connection.saveData === true,
    effectiveType: connection.effectiveType,
    deviceMemory: navigator.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    isSmallScreen: !window.matchMedia("(min-width: 900px)").matches,
    hasWebgl,
    hasFastWebgl: hasWebgl && canUseWebgl({ failIfMajorPerformanceCaveat: true }),
  };
}

// Pure: device facts in, "none" | "light" | "full" out. Missing values are ignored.
// Intended change: weak desktops (few cores, low memory, saveData, software WebGL) now get light
// textures too (before, any screen 900px or wider got the big ones).
function chooseQualityTier(device) {
  if (!device.hasWebgl) return "none"; // no WebGL: keep the 2D drawing
  if (device.saveData) return "light"; // the visitor asked to save data
  if (device.effectiveType === "2g" || device.effectiveType === "slow-2g") return "light"; // slow network
  if (device.deviceMemory < 4) return "light"; // little memory
  if (device.hardwareConcurrency < 4) return "light"; // few processor cores
  if (!device.hasFastWebgl) return "light"; // WebGL is only software rendering
  return "full";
}

// ?quality=full|light|none in the address forces a tier (for testing).
function readTierFromUrl() {
  const wanted = new URLSearchParams(window.location.search).get("quality");
  return ["full", "light", "none"].includes(wanted) ? wanted : null;
}

// Which table of numbers goes with a tier (and the screen size).
function pickSettings(tier, isSmallScreen) {
  if (tier !== "full") return PIZZA_QUALITY_SETTINGS.light;
  return isSmallScreen ? PIZZA_QUALITY_SETTINGS.fullSmallScreen : PIZZA_QUALITY_SETTINGS.full;
}

// Returns { tier, ...settings }. Worked out once, then remembered.
// Small screens never get the big textures, even on a "full" tier (phones used to get the
// phone settings), so they get the "fullSmallScreen" table.
function getPizzaQuality() {
  if (cachedPizzaQuality) return cachedPizzaQuality;
  const device = readDeviceInfo();
  const tier = readTierFromUrl() || chooseQualityTier(device);
  const settings = pickSettings(tier, device.isSmallScreen);
  cachedPizzaQuality = { tier, ...settings };
  return cachedPizzaQuality;
}
