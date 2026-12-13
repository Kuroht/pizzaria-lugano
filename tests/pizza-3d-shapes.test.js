// Covers the pure maths of the crust (pizza-3d-crust.js) and the cheese relief (pizza-3d-cheese.js).
// Why: the parts of a cut pizza must meet without a gap, and cheese relief must stay tiny so
// toppings never float above it.
const test = require("node:test");
const assert = require("node:assert");
const { loadBrowserScript, evaluate, toPlainData } = require("./helpers");

// createRandom as in pizza-art.js (a small seeded random number generator).
function createRandom(seedText) {
  let hash = 0;
  for (const character of seedText) hash = (hash * 31 + character.charCodeAt(0)) % 2147483646;
  let seed = hash + 1;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// A tiny stand-in for three.js's LatheGeometry (same vertex order and angle maths as r149), so the
// crust code can be tested without three.js. computeVertexNormals gives the first column (1,0,0)
// and the last (0,1,0), the way a closed lathe's seam ends up different.
const fakeThree = {
  Vector2: class { constructor(x, y) { this.x = x; this.y = y; } },
  LatheGeometry: class {
    constructor(points, segments, phiStart, phiLength) {
      const positions = [];
      for (let i = 0; i <= segments; i++) {
        const phi = phiStart + (i / segments) * phiLength;
        points.forEach((point) => positions.push([point.x * Math.sin(phi), point.y, point.x * Math.cos(phi)]));
      }
      const normals = positions.map(() => [0, 0, 0]);
      this.pointCount = points.length;
      this.attributes = {
        position: { count: positions.length, getX: (i) => positions[i][0], getY: (i) => positions[i][1], getZ: (i) => positions[i][2], setY: (i, y) => { positions[i][1] = y; } },
        normal: { getX: (i) => normals[i][0], getY: (i) => normals[i][1], getZ: (i) => normals[i][2], setXYZ: (i, x, y, z) => { normals[i] = [x, y, z]; } },
      };
      this.normals = normals;
      this.segments = segments;
    }
    computeVertexNormals() {
      this.normals.forEach((normal, i) => { normal.splice(0, 3, ...(i < this.pointCount ? [1, 0, 0] : [0, 1, 0])); });
    }
  },
};

function loadCrust(crustBubbles = true) {
  return loadBrowserScript("pizza-3d-crust.js", { createRandom, getPizzaQuality: () => ({ crustBubbles }), THREE: fakeThree });
}

test("crustPuff stays between 0.85 and 1.15 all the way round", () => {
  const context = loadCrust();
  for (let step = 0; step < 720; step++) {
    const puff = evaluate(context, `crustPuff(${(step / 720) * Math.PI * 2})`);
    assert.ok(puff >= 0.85 && puff <= 1.15, `puff ${puff} at step ${step}`);
  }
});

test("crustPuff is the same at 0 and 2 PI, so a full circle closes without a seam", () => {
  const context = loadCrust();
  const start = evaluate(context, "crustPuff(0)");
  const end = evaluate(context, `crustPuff(${Math.PI * 2})`);
  assert.ok(Math.abs(start - end) < 1e-9);
});

test("crustProfileAt only raises points above the cheese level, never the underside", () => {
  const context = loadCrust();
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

test("a lathe vertex at angle theta is exactly as tall as crustProfileAt(theta), so cut faces match the crust", () => {
  const context = loadCrust(true);
  const thetaStart = 0.5;
  const thetaLength = 1.2;
  const geometry = evaluate(context, `createCrustGeometry(${thetaStart}, ${thetaLength}, 12)`);
  const pointCount = evaluate(context, "CRUST_PROFILE.length");
  for (let column = 0; column <= 12; column++) {
    const theta = thetaStart + (column / 12) * thetaLength;
    const profile = toPlainData(evaluate(context, `crustProfileAt(${theta})`));
    for (let point = 0; point < pointCount; point++) {
      const vertexHeight = geometry.attributes.position.getY(column * pointCount + point);
      assert.ok(Math.abs(vertexHeight - profile[point][1]) < 1e-9, `column ${column}, point ${point}`);
    }
  }
});

test("a closed crust has the same normal on its first and last column (no seam)", () => {
  const context = loadCrust();
  const geometry = evaluate(context, `createCrustGeometry(0, ${Math.PI * 2}, 8)`);
  const pointCount = evaluate(context, "CRUST_PROFILE.length");
  for (let point = 0; point < pointCount; point++) {
    assert.deepStrictEqual(geometry.normals[point], geometry.normals[8 * pointCount + point]);
  }
});

test("a crust that is only a part of the circle keeps its own end normals", () => {
  const context = loadCrust();
  const geometry = evaluate(context, "createCrustGeometry(0, 1, 8)");
  assert.deepStrictEqual(geometry.normals[0], [1, 0, 0]);
});

test("without bubbles (light tier) the crust height is just the puff", () => {
  const context = loadCrust(false);
  const height = evaluate(context, "crustHeightAt(1.1, 5)");
  const expected = evaluate(context, "0.07 + (CRUST_PROFILE[5][1] - 0.07) * crustPuff(1.1)");
  assert.ok(Math.abs(height - expected) < 1e-12);
});
