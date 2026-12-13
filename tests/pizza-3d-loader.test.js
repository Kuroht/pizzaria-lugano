// Covers pizza-3d-loader.js: the list of 3D files and how they are added to the page.
// Why: the files must load in the right order, never twice (a repeated top-level const
// would crash), and every listed file must really exist on disk.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { SITE_FOLDER, loadBrowserScript, evaluate, toPlainData } = require("./helpers");

const FOLDER_URL = "https://example.test/site/";
const LOADER_URL = FOLDER_URL + "pizza-3d-loader.js";

// Fake page. "alreadyOnPage" lists script URLs that are already in the document.
// Added scripts are recorded in "addedUrls" and "load" successfully on the next tick.
function makeBrowser(alreadyOnPage = [], { failUrl } = {}) {
  const addedUrls = [];
  const document = {
    currentScript: { src: LOADER_URL },
    scripts: alreadyOnPage.map((src) => ({ src })),
    createElement: () => ({}),
    head: {
      appendChild(script) {
        addedUrls.push(script.src);
        setTimeout(() => (script.src === failUrl ? script.onerror(new Error("failed")) : script.onload()), 0);
      },
    },
  };
  return { addedUrls, browser: { document, window: {} } };
}

function loadLoader(alreadyOnPage, options) {
  const { addedUrls, browser } = makeBrowser(alreadyOnPage, options);
  const context = loadBrowserScript("pizza-3d-loader.js", browser);
  return { context, addedUrls };
}

function listFiles(context) {
  return toPlainData(evaluate(context, "PIZZA_3D_FILES"));
}

test("file list starts with three.js and ends with pizza-3d.js", () => {
  const files = listFiles(loadLoader().context);
  assert.match(files[0], /three(\.min)?\.js$/);
  assert.strictEqual(files[files.length - 1], FOLDER_URL + "pizza-3d.js");
});

test("file list has no duplicates", () => {
  const files = listFiles(loadLoader().context);
  assert.strictEqual(new Set(files).size, files.length);
});

test("pizza-art.js comes before the files that use it", () => {
  const files = listFiles(loadLoader().context);
  assert.ok(files.indexOf(FOLDER_URL + "pizza-art.js") < files.indexOf(FOLDER_URL + "pizza-3d-textures.js"));
});

test("every local file in the list exists on disk", () => {
  const files = listFiles(loadLoader().context);
  const localFiles = files.filter((url) => url.startsWith(FOLDER_URL));
  assert.ok(localFiles.length > 0);
  for (const url of localFiles) {
    const fileName = url.slice(FOLDER_URL.length);
    assert.ok(fs.existsSync(path.join(SITE_FOLDER, fileName)), `${fileName} is missing`);
  }
});

test("every pizza-3d-*.js file on disk is in the list", () => {
  const files = listFiles(loadLoader().context);
  const filesOnDisk = fs.readdirSync(SITE_FOLDER).filter((name) => /^pizza-3d.*\.js$/.test(name) && name !== "pizza-3d-loader.js" && name !== "pizza-3d-quality.js");
  for (const fileName of filesOnDisk) {
    assert.ok(files.includes(FOLDER_URL + fileName), `${fileName} is not in PIZZA_3D_FILES`);
  }
});

test("isScriptOnPage finds a script that is on the page", () => {
  const { context } = loadLoader([FOLDER_URL + "pizza-art.js"]);
  assert.strictEqual(evaluate(context, `isScriptOnPage("${FOLDER_URL}pizza-art.js")`), true);
});

test("isScriptOnPage is false for a script that is not on the page", () => {
  const { context } = loadLoader([FOLDER_URL + "pizza-art.js"]);
  assert.strictEqual(evaluate(context, `isScriptOnPage("${FOLDER_URL}pizza-3d.js")`), false);
});

test("loadPizza3dFiles adds every file, in the listed order", async () => {
  const { context, addedUrls } = loadLoader();
  await evaluate(context, "loadPizza3dFiles()");
  assert.deepStrictEqual(addedUrls, listFiles(context));
});

test("loadPizza3dFiles skips files already on the page", async () => {
  const artUrl = FOLDER_URL + "pizza-art.js";
  const { context, addedUrls } = loadLoader([artUrl]);
  await evaluate(context, "loadPizza3dFiles()");
  assert.ok(!addedUrls.includes(artUrl));
  assert.strictEqual(addedUrls.length, listFiles(context).length - 1);
});

test("loadPizza3dFiles adds nothing when every file is already on the page", async () => {
  const { context, addedUrls } = loadLoader(listFiles(loadLoader().context));
  await evaluate(context, "loadPizza3dFiles()");
  assert.deepStrictEqual(addedUrls, []);
});

test("calling loadPizza3dFiles twice gives the same promise and adds files once", async () => {
  const { context, addedUrls } = loadLoader();
  const first = evaluate(context, "loadPizza3dFiles()");
  const second = evaluate(context, "loadPizza3dFiles()");
  assert.strictEqual(first, second);
  await first;
  assert.strictEqual(addedUrls.length, listFiles(context).length);
});

test("loadPizza3dFiles rejects when a file fails to load", async () => {
  const failUrl = FOLDER_URL + "pizza-3d-base.js";
  const { context } = loadLoader([], { failUrl });
  await assert.rejects(evaluate(context, "loadPizza3dFiles()"));
});
