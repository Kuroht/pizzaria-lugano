// Draws pizzas as SVG pictures: a base (crust, sauce, cheese) plus pieces for each topping.
// Used for menu cards without a photo, and for the animated "Monte a sua pizza" page.

// What each ingredient looks like. The first entry with a matching keyword wins.
const toppingLooks = [
  { keywords: ["massa dupla"], shape: "none", color: "" }, // nothing to draw
  { keywords: ["chouriço", "salsicha", "salame", "linguiça"], shape: "circle", color: "#a3281c" },
  { keywords: ["bacon", "fiambre", "presunto"], shape: "strip", color: "#e7a3a0" },
  { keywords: ["pimentos", "tomate fresco"], shape: "strip", color: "#d9331f" },
  { keywords: ["cebola"], shape: "strip", color: "#f3e9f1" },
  { keywords: ["cenoura"], shape: "strip", color: "#f08c2b" },
  { keywords: ["cogumelos"], shape: "blob", color: "#a07c5b" },
  { keywords: ["ananás", "pêssego"], shape: "blob", color: "#f5d24a" },
  { keywords: ["camarão", "marisco", "lagosta", "delícias", "anchovas"], shape: "blob", color: "#f08a5d" },
  { keywords: ["atum", "frango", "bife", "hambúrguer"], shape: "blob", color: "#c9a27a" },
  { keywords: ["queijo", "gorgonzola", "mozzarella", "natas"], shape: "blob", color: "#fff6d6" },
  { keywords: ["azeitonas"], shape: "dot", color: "#222222" },
  { keywords: ["milho"], shape: "dot", color: "#f2c21b" },
  { keywords: ["ovo"], shape: "egg", color: "#ffffff" },
];
// Anything not listed (orégãos, rúcula, alcachofra, curgete...) becomes small green bits.
const defaultLook = { shape: "dot", color: "#4f7a32" };

// These two are drawn as whole layers, not as pieces.
const BASE_LAYERS = ["molho de tomate", "mozzarella"];

// How many pieces of each shape go on the pizza.
const pieceCounts = { none: 0, circle: 8, strip: 9, blob: 8, dot: 14, egg: 1 };

function findLook(name) {
  const look = toppingLooks.find((item) => item.keywords.some((keyword) => name.includes(keyword)));
  return look || defaultLook;
}

// A tiny "random" number generator that always gives the same numbers for the same text,
// so a topping lands in the same places every time the pizza is drawn.
function createRandom(seedText) {
  let hash = 0;
  for (const character of seedText) hash = (hash * 31 + character.charCodeAt(0)) % 2147483646;
  let seed = hash + 1;
  return function nextRandom() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// One piece of topping at position (x, y), turned by "rotation" degrees.
function createPieceSvg(look, x, y, rotation) {
  if (look.shape === "circle") return `<circle cx="${x}" cy="${y}" r="7" fill="${look.color}"/>`;
  if (look.shape === "dot") return `<circle cx="${x}" cy="${y}" r="2.8" fill="${look.color}"/>`;
  if (look.shape === "egg") {
    return `<circle cx="${x}" cy="${y}" r="15" fill="#ffffff"/><circle cx="${x + 2}" cy="${y - 1}" r="6" fill="#f6b21a"/>`;
  }
  if (look.shape === "strip") {
    return `<rect x="${x - 9}" y="${y - 2.5}" width="18" height="5" rx="2.5" fill="${look.color}" transform="rotate(${rotation} ${x} ${y})"/>`;
  }
  // "blob"
  return `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="${look.color}" transform="rotate(${rotation} ${x} ${y})"/>`;
}

// One topping = a group of pieces scattered over the pizza.
// "key" names the group (the builder page uses it to find it again).
// "baseDelay" (ms) makes toppings drop in one after another.
function createToppingSvg(name, key, baseDelay) {
  const look = findLook(name);
  const random = createRandom(key);
  let pieces = "";

  for (let index = 0; index < pieceCounts[look.shape]; index++) {
    // Square root spreads pieces evenly instead of bunching them in the middle.
    const angle = random() * Math.PI * 2;
    const distance = look.shape === "egg" ? random() * 10 : Math.sqrt(random()) * 68;
    const x = Math.round((100 + Math.cos(angle) * distance) * 10) / 10;
    const y = Math.round((100 + Math.sin(angle) * distance) * 10) / 10;
    const rotation = Math.round(random() * 180);
    const delay = baseDelay + index * 35;
    pieces += `<g class="piece" style="animation-delay:${delay}ms">${createPieceSvg(look, x, y, rotation)}</g>`;
  }
  return `<g class="topping" data-key="${key}">${pieces}</g>`;
}

// A whole pizza. Static pizzas (menu cards) don't animate.
function createPizzaSvg(ingredients, isStatic) {
  const toppings = ingredients
    .filter((name) => !BASE_LAYERS.includes(name))
    .map((name, index) => createToppingSvg(name, "base:" + name, index * 120))
    .join("");
  const sauceClass = ingredients.includes("molho de tomate") ? "" : " is-off";
  const cheeseClass = ingredients.includes("mozzarella") ? "" : " is-off";
  const staticClass = isStatic ? " is-static" : "";

  return `
    <svg class="pizza-art${staticClass}" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="97" fill="#c98a45"/>
      <circle cx="100" cy="100" r="90" fill="#e9c48c"/>
      <circle class="layer layer-sauce${sauceClass}" cx="100" cy="100" r="85" fill="#c8402f"/>
      <circle class="layer layer-cheese${cheeseClass}" cx="100" cy="100" r="80" fill="#f4d27c"/>
      <g class="toppings">${toppings}</g>
    </svg>`;
}

// The toppings that should be on the pizza, each with a unique key.
// Keys keep "fiambre" (from the pizza) and "fiambre" (an extra) apart.
// Used by both the 2D drawing and the 3D pizza.
function listToppings(keptList, extraNames) {
  const fromPizza = keptList
    .filter((name) => !BASE_LAYERS.includes(name))
    .map((name) => ({ key: "base:" + name, name }));
  const fromExtras = extraNames.map((name) => ({ key: "extra:" + name, name }));
  return fromPizza.concat(fromExtras);
}
