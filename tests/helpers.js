// Small shared helpers for the tests: they load a browser script into a fake page.
// The site has no build step, so scripts are plain browser scripts (no exports).
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SITE_FOLDER = path.join(__dirname, "..");

// Runs one site script inside a fresh fake browser and returns that context.
// "browser" holds the fake window/document/navigator the script expects.
function loadBrowserScript(fileName, browser) {
  const context = vm.createContext({ URLSearchParams, setTimeout, ...browser });
  const code = fs.readFileSync(path.join(SITE_FOLDER, fileName), "utf8");
  vm.runInContext(code, context, { filename: fileName });
  return context;
}

// Reads a top-level name (even a const) or any expression from inside the context.
function evaluate(context, expression) {
  return vm.runInContext(expression, context);
}

// Copies a value out of the context so assert.deepStrictEqual compares plain data.
function toPlainData(value) {
  return JSON.parse(JSON.stringify(value));
}

module.exports = { SITE_FOLDER, loadBrowserScript, evaluate, toPlainData };
