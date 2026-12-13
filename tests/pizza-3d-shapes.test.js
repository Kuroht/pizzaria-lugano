// Covers the pure maths of the crust (pizza-3d-crust.js) and the cheese relief (pizza-3d-cheese.js).
// Why: the parts of a cut pizza must meet without a gap, and cheese relief must stay tiny so
// toppings never float above it.
const test = require("node:test");
const assert = require("node:assert");
const { loadBrowserScript, evaluate, toPlainData } = require("./helpers");

test("crustPuff stays between 0.85 and 1.15 all the way round", () => {
  const context = loadBrowserScript("pizza-3d-crust.js", {});
  for (let step = 0; step < 720; step++) {
    const puff = evaluate(context, `crustPuff(${(step / 720) * Math.PI * 2})`);
    assert.ok(puff >= 0.85 && puff <= 1.15, `puff ${puff} at step ${step}`);
  }
});

test("crustPuff is the same at 0 and 2 PI, so a full circle closes without a seam", () => {
  const context = loadBrowserScript("pizza-3d-crust.js", {});
  const start = evaluate(context, "crustPuff(0)");
  const end = evaluate(context, `crustPuff(${Math.PI * 2})`);
  assert.ok(Math.abs(start - end) < 1e-9);
});

test("crustProfileAt only raises points above the cheese level, never the underside", () => {
  const context = loadBrowserScript("pizza-3d-crust.js", {});
  const flat = toPlainData(evaluate(context, "CRUST_PROFILE"));
  const puffed = toPlainData(evaluate(context, "crustProfileAt(1.3)"));
  assert.strictEqual(puffed.length, flat.length);
  flat.forEach(([distance, height], index) => {
    assert.strictEqual(puffed[index][0], distance);
    if (height <= 0.07) assert.strictEqual(puffed[index][1], height);
  });
});

test("cheese relief stays under 0.006 everywhere, even on a pile of blisters", () => {
  const context = loadBrowserScript("pizza-3d-cheese.js", {});
  const blisters = Array.from({ length: 20 }, () => ({ x: 0.5, y: 0.5, radius: 0.03 })); // all on the same spot
  let tallest = 0;
  for (let x = -1.8; x <= 1.8; x += 0.1) {
    for (let y = -1.8; y <= 1.8; y += 0.1) {
      tallest = Math.max(tallest, evaluate(context, `cheeseHeightAt(${x}, ${y}, 1.86, ${JSON.stringify(blisters)})`));
    }
  }
  assert.ok(tallest < 0.006, `tallest relief ${tallest}`);
});

test("a blister planned at the canvas centre raises the cheese at the disc centre", () => {
  const context = loadBrowserScript("pizza-3d-cheese.js", {});
  const blister = [{ x: 0.5, y: 0.5, radius: 0.05 }];
  const onBlister = evaluate(context, `cheeseHeightAt(0, 0, 1.86, ${JSON.stringify(blister)})`);
  const farAway = evaluate(context, `cheeseHeightAt(1.5, 0, 1.86, ${JSON.stringify(blister)})`);
  assert.ok(onBlister > farAway + 0.002);
});
