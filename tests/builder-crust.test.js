// Covers builder-crust.js: the crust choice and the "no double crust on the calzone" rule.
// Why: a wrong price (counted twice, or kept on the calzone) would show up in a real order.
const test = require("node:test");
const assert = require("node:assert");
const { loadBrowserScript, evaluate, toPlainData } = require("./helpers");

const extraList = [
  { group: "Carne", name: "bacon", price: 2.5 },
  { group: "Massa", name: "massa dupla", price: 2.0 },
];

// Fake page: "inputs" is what #crust-options and #extra-options contain.
function loadCrustScript({ checkedCrustValue = null, inputs = [] } = {}) {
  const document = {
    querySelector(selector) {
      if (selector.includes(":checked")) return checkedCrustValue === null ? null : { value: checkedCrustValue };
      if (selector.includes('value=""')) return inputs.find((input) => input.value === "") || null;
      return null;
    },
    querySelectorAll: () => inputs,
    getElementById: () => null,
  };
  return loadBrowserScript("builder-crust.js", { document, extraList });
}

test("the calzone (Nº 8) cannot have a double crust, other pizzas can", () => {
  const context = loadCrustScript();
  assert.strictEqual(evaluate(context, "canHaveDoubleCrust({ number: 8 })"), false);
  assert.strictEqual(evaluate(context, "canHaveDoubleCrust({ number: 7 })"), true);
});

test("readChosenCrust gives the extra for a chosen radio, and null for Normal or no fieldset", () => {
  assert.deepStrictEqual(toPlainData(evaluate(loadCrustScript({ checkedCrustValue: "massa dupla" }), "readChosenCrust()")), extraList[1]);
  assert.strictEqual(evaluate(loadCrustScript({ checkedCrustValue: "" }), "readChosenCrust()"), null);
  assert.strictEqual(evaluate(loadCrustScript(), "readChosenCrust()"), null);
});

test("withChosenCrust adds the crust to the extras once, so the price counts it once", () => {
  const context = loadCrustScript({ checkedCrustValue: "massa dupla" });
  const extras = toPlainData(evaluate(context, `withChosenCrust(${JSON.stringify([extraList[0]])})`));
  assert.deepStrictEqual(extras.map((extra) => extra.name), ["bacon", "massa dupla"]);
  const total = extras.reduce((sum, extra) => sum + extra.price, 10);
  assert.strictEqual(total, 14.5);
});

test("withChosenCrust leaves the extras alone on Normal", () => {
  const context = loadCrustScript({ checkedCrustValue: "" });
  assert.strictEqual(toPlainData(evaluate(context, `withChosenCrust(${JSON.stringify([extraList[0]])})`)).length, 1);
});

test("choosing the calzone disables and unticks the double crust and goes back to Normal", () => {
  const doubleRadio = { value: "massa dupla", checked: true, disabled: false };
  const normalRadio = { value: "", checked: false, disabled: false };
  const baconBox = { value: "bacon", checked: true, disabled: false };
  const context = loadCrustScript({ inputs: [normalRadio, doubleRadio, baconBox] });
  evaluate(context, "applyCrustRules({ number: 8 })");
  assert.deepStrictEqual([doubleRadio.disabled, doubleRadio.checked], [true, false]);
  assert.strictEqual(normalRadio.checked, true);
  assert.deepStrictEqual([baconBox.disabled, baconBox.checked], [false, true]); // other extras are untouched
  evaluate(context, "applyCrustRules({ number: 7 })");
  assert.strictEqual(doubleRadio.disabled, false); // allowed again, but not ticked for the customer
  assert.strictEqual(doubleRadio.checked, false);
});
