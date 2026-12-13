// Covers pizza-3d-quality.js: which 3D tier a device gets and which numbers go with it.
// Why: a wrong tier would make phones slow or hide the 3D pizza, so the rules are pinned down.
const test = require("node:test");
const assert = require("node:assert");
const { loadBrowserScript, evaluate, toPlainData } = require("./helpers");

// A strong desktop: every rule says "full". Tests change one fact at a time.
const strongDevice = {
  hasWebgl: true,
  hasFastWebgl: true,
  saveData: false,
  effectiveType: "4g",
  deviceMemory: 8,
  hardwareConcurrency: 8,
};

function chooseTier(deviceChanges) {
  const context = loadBrowserScript("pizza-3d-quality.js", {});
  const device = { ...strongDevice, ...deviceChanges };
  return evaluate(context, `chooseQualityTier(${JSON.stringify(device)})`);
}

test("strong device gets the full tier", () => {
  assert.strictEqual(chooseTier({}), "full");
});

test("no WebGL gives none, even with save data on", () => {
  assert.strictEqual(chooseTier({ hasWebgl: false }), "none");
  assert.strictEqual(chooseTier({ hasWebgl: false, saveData: true }), "none");
});

test("save data gives light", () => {
  assert.strictEqual(chooseTier({ saveData: true }), "light");
});

test("2g and slow-2g networks give light", () => {
  assert.strictEqual(chooseTier({ effectiveType: "2g" }), "light");
  assert.strictEqual(chooseTier({ effectiveType: "slow-2g" }), "light");
});

test("3g network is not treated as slow", () => {
  assert.strictEqual(chooseTier({ effectiveType: "3g" }), "full");
});

test("device memory below 4 gives light, 4 is still full", () => {
  assert.strictEqual(chooseTier({ deviceMemory: 2 }), "light");
  assert.strictEqual(chooseTier({ deviceMemory: 3.9 }), "light");
  assert.strictEqual(chooseTier({ deviceMemory: 4 }), "full");
});

test("fewer than 4 processor cores gives light, 4 is still full", () => {
  assert.strictEqual(chooseTier({ hardwareConcurrency: 2 }), "light");
  assert.strictEqual(chooseTier({ hardwareConcurrency: 4 }), "full");
});

test("software-only WebGL gives light", () => {
  assert.strictEqual(chooseTier({ hasFastWebgl: false }), "light");
});

test("missing values (like Safari) are ignored and still give full", () => {
  const unknownFacts = { effectiveType: undefined, deviceMemory: undefined, hardwareConcurrency: undefined };
  assert.strictEqual(chooseTier(unknownFacts), "full");
});

test("settings: light keeps the old phone numbers and no extras, full the old computer numbers plus extras", () => {
  const context = loadBrowserScript("pizza-3d-quality.js", {});
  const settings = toPlainData(evaluate(context, "PIZZA_QUALITY_SETTINGS"));
  assert.deepStrictEqual(settings.light, {
    cheeseTextureSize: 1024, crustTextureWidth: 1024, crustTextureHeight: 256, shadowMapSize: 1024, maxPixelRatio: 1.5,
    surfaceTextureSize: 0, useRoomReflections: false, cheeseRadialSegments: 0, crustSegments: 96, crustBubbles: false,
  });
  assert.deepStrictEqual(settings.full, {
    cheeseTextureSize: 2048, crustTextureWidth: 2048, crustTextureHeight: 512, shadowMapSize: 2048, maxPixelRatio: 2,
    surfaceTextureSize: 1024, useRoomReflections: true, cheeseRadialSegments: 40, crustSegments: 192, crustBubbles: true,
  });
});

test("settings: a strong phone keeps the light textures but gets small surface maps and reflections", () => {
  const context = loadBrowserScript("pizza-3d-quality.js", {});
  const settings = toPlainData(evaluate(context, "PIZZA_QUALITY_SETTINGS"));
  const { surfaceTextureSize, useRoomReflections, cheeseRadialSegments, ...sameAsLight } = settings.fullSmallScreen;
  assert.strictEqual(surfaceTextureSize, 512);
  assert.strictEqual(useRoomReflections, true);
  assert.ok(cheeseRadialSegments > 0);
  assert.strictEqual(sameAsLight.cheeseTextureSize, settings.light.cheeseTextureSize);
  assert.strictEqual(sameAsLight.shadowMapSize, settings.light.shadowMapSize);
  assert.strictEqual(sameAsLight.maxPixelRatio, settings.light.maxPixelRatio);
});

// ---- getPizzaQuality: uses a fake browser ----

// Builds a fake browser. "options" can turn off WebGL, make it slow, shrink the screen, etc.
function makeBrowser(options = {}) {
  const { webgl = "fast", smallScreen = false, search = "", connection, deviceMemory = 8, cores = 8 } = options;
  const counters = { canvasesCreated: 0 };
  const document = {
    createElement() {
      counters.canvasesCreated += 1;
      return {
        getContext(type, contextOptions) {
          if (webgl === "none") return null;
          // "slow" = WebGL exists but the browser refuses it when performance caveats are not allowed.
          if (webgl === "slow" && contextOptions && contextOptions.failIfMajorPerformanceCaveat) return null;
          return { getExtension: () => null };
        },
      };
    },
  };
  const window = {
    location: { search },
    matchMedia: () => ({ matches: !smallScreen }), // "(min-width: 900px)" matches on big screens
  };
  const navigator = { connection, deviceMemory, hardwareConcurrency: cores };
  return { counters, browser: { window, document, navigator } };
}

function getQuality(options) {
  const { browser } = makeBrowser(options);
  const context = loadBrowserScript("pizza-3d-quality.js", browser);
  return toPlainData(evaluate(context, "getPizzaQuality()"));
}

test("getPizzaQuality: big strong screen gets the full tier and full settings", () => {
  const quality = getQuality();
  assert.strictEqual(quality.tier, "full");
  assert.strictEqual(quality.cheeseTextureSize, 2048);
  assert.strictEqual(quality.maxPixelRatio, 2);
});

test("getPizzaQuality: small screen keeps the full tier but uses the small-screen settings", () => {
  const quality = getQuality({ smallScreen: true });
  assert.strictEqual(quality.tier, "full");
  assert.strictEqual(quality.cheeseTextureSize, 1024);
  assert.strictEqual(quality.maxPixelRatio, 1.5);
  assert.strictEqual(quality.surfaceTextureSize, 512);
});

test("getPizzaQuality: no WebGL gives tier none with light settings", () => {
  const quality = getQuality({ webgl: "none" });
  assert.strictEqual(quality.tier, "none");
  assert.strictEqual(quality.shadowMapSize, 1024);
  assert.strictEqual(quality.surfaceTextureSize, 0);
});

test("getPizzaQuality: slow software WebGL gives light", () => {
  assert.strictEqual(getQuality({ webgl: "slow" }).tier, "light");
});

test("getPizzaQuality: save data from the browser gives light", () => {
  assert.strictEqual(getQuality({ connection: { saveData: true } }).tier, "light");
});

test("getPizzaQuality: ?quality=light forces light on a strong device", () => {
  assert.strictEqual(getQuality({ search: "?quality=light" }).tier, "light");
});

test("getPizzaQuality: ?quality=none forces none", () => {
  assert.strictEqual(getQuality({ search: "?quality=none" }).tier, "none");
});

test("getPizzaQuality: ?quality=full forces full tier even without WebGL", () => {
  assert.strictEqual(getQuality({ search: "?quality=full", webgl: "none" }).tier, "full");
});

test("getPizzaQuality: ?quality=full on a small screen still uses the light textures", () => {
  const quality = getQuality({ search: "?quality=full", smallScreen: true });
  assert.strictEqual(quality.tier, "full");
  assert.strictEqual(quality.cheeseTextureSize, 1024);
});

test("getPizzaQuality: an unknown ?quality value is ignored", () => {
  assert.strictEqual(getQuality({ search: "?quality=ultra" }).tier, "full");
});

test("getPizzaQuality: result is cached, so the device is only checked once", () => {
  const { browser, counters } = makeBrowser();
  const context = loadBrowserScript("pizza-3d-quality.js", browser);
  const first = evaluate(context, "getPizzaQuality()");
  const canvasesAfterFirstCall = counters.canvasesCreated;
  const second = evaluate(context, "getPizzaQuality()");
  assert.strictEqual(first, second);
  assert.strictEqual(counters.canvasesCreated, canvasesAfterFirstCall);
});
