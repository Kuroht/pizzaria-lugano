// Builds the 3D toppings (used by pizza-3d.js). Each ingredient gets its own kind of piece;
// the pieces themselves are made in pizza-3d-makers-meat.js and pizza-3d-makers-veg.js.

// Which kind of piece each ingredient gets. The FIRST entry with a matching keyword wins,
// so more specific names come first (e.g. "delícias de lagosta" before "lagosta").
const toppingKinds = [
  { keywords: ["massa dupla"], kind: "none" },
  { keywords: ["chouriço", "salame"], kind: "salami" },
  { keywords: ["salsicha"], kind: "sausage" },
  { keywords: ["linguiça"], kind: "linguica" },
  { keywords: ["bacon"], kind: "bacon" },
  { keywords: ["presunto"], kind: "prosciutto" },
  { keywords: ["fiambre"], kind: "ham" },
  { keywords: ["bife"], kind: "steak" },
  { keywords: ["hambúrguer"], kind: "mince" },
  { keywords: ["frango"], kind: "chicken" },
  { keywords: ["atum"], kind: "tuna" },
  { keywords: ["anchovas"], kind: "anchovy" },
  { keywords: ["camarão"], kind: "shrimp" },
  { keywords: ["marisco"], kind: "seafoodMix" },
  { keywords: ["delícias"], kind: "surimi" },
  { keywords: ["lagosta"], kind: "lobster" },
  { keywords: ["gorgonzola"], kind: "gorgonzola" },
  { keywords: ["quatro queijos", "4 qualidades"], kind: "fourCheese" },
  { keywords: ["mozzarella"], kind: "mozzarella" },
  { keywords: ["queijo"], kind: "gratedCheese" },
  { keywords: ["natas"], kind: "cream" },
  { keywords: ["molho de tomate"], kind: "sauceDrops" },
  { keywords: ["ovo"], kind: "egg" },
  { keywords: ["pimentos"], kind: "pepper" },
  { keywords: ["tomate fresco"], kind: "tomato" },
  { keywords: ["curgete"], kind: "zucchini" },
  { keywords: ["cogumelos"], kind: "mushroom" },
  { keywords: ["azeitonas"], kind: "olive" },
  { keywords: ["milho"], kind: "corn" },
  { keywords: ["ananás"], kind: "pineapple" },
  { keywords: ["pêssego"], kind: "peach" },
  { keywords: ["alcachofra"], kind: "artichoke" },
  { keywords: ["cebola"], kind: "onion" },
  { keywords: ["cenoura"], kind: "carrot" },
  { keywords: ["rúcula", "manjericão"], kind: "leaf" },
];
// Orégãos and anything not listed: small green flakes.
const defaultKind = { kind: "herb" };

// Top of the cheese: toppings rest just above this height.
const CHEESE_TOP = 0.086; // a hair under the cheese relief, so pieces look pressed into it

function findKind(name) {
  return toppingKinds.find((item) => item.keywords.some((keyword) => name.includes(keyword))) || defaultKind;
}

// The count and make() for a kind (herb flakes if the kind is unknown).
function findMaker(kind) {
  return meatMakers[kind] || vegMakers[kind] || vegMakers.herb;
}

// One topping = a group of pieces scattered over the pizza, each waiting to drop in.
function createTopping3d(name, key, startTime) {
  const look = findKind(name);
  const maker = findMaker(look.kind);
  const random = createRandom(key);
  const topping = new THREE.Group();
  topping.userData.key = key;

  const stagger = Math.min(35, 700 / Math.max(maker.count, 1)); // lots of pieces (herbs) drop faster

  for (let index = 0; index < maker.count; index++) {
    const angle = random() * Math.PI * 2;
    const distance = look.kind === "egg" ? random() * 0.25 : Math.sqrt(random()) * 1.5;
    const { object, height } = maker.make(random);
    const sink = addMeltedCheese(object, look.kind, random); // see pizza-3d-melt.js

    object.scale.multiplyScalar(0.85 + random() * 0.3); // pieces aren't all the same size
    object.position.set(Math.cos(angle) * distance, CHEESE_TOP + height - sink, Math.sin(angle) * distance);
    object.rotation.set((random() - 0.5) * 0.2, random() * Math.PI * 2, (random() - 0.5) * 0.2); // slightly tilted
    object.visible = false; // shown when its drop starts

    // Where it lands and when it starts falling (pizza-3d.js animates it).
    object.userData.restingY = object.position.y;
    object.userData.baseScale = object.scale.clone();
    object.userData.dropStart = startTime + index * stagger;
    topping.add(object);
  }
  return topping;
}
