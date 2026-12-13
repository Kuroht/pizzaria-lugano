// Fills the printable menu from menu-data.js: pizzas by group (front) and supplements (back),
// in the language chosen in the toolbar (translations in ../traducoes/).

function formatPrice(value) {
  return value.toFixed(2).replace(".", ",") + " €";
}

// Pizzas without meat or fish get a small "V".
const meatOrFishWords = [
  "fiambre", "presunto", "chouriço", "salame", "salsicha", "linguiça", "bacon", "bife",
  "hambúrguer", "frango", "atum", "anchovas", "camarão", "marisco", "lagosta",
];

function isVegetarian(pizza) {
  return !pizza.ingredients.some((ingredient) => meatOrFishWords.some((word) => ingredient.includes(word)));
}

// One line of the menu: "7 · Lugano ........ 11,00 €" with the ingredients underneath.
function createPizzaLine(pizza) {
  const veg = isVegetarian(pizza) ? ' <span class="veg">V</span>' : "";
  // Tomato sauce and mozzarella are on almost every pizza, so they're left out to save space.
  const toppings = pizza.ingredients.filter((name) => name !== "molho de tomate" && name !== "mozzarella");
  const base = [translateIngredient("molho de tomate"), translateIngredient("mozzarella")];
  const toppingsText = base.concat(toppings.map(translateIngredient)).join(", ");
  return `
    <div class="dish">
      <div class="dish-row"><span>${pizza.number} · ${translatePizzaName(pizza.name)}${veg}</span><span class="dots"></span><span>${formatPrice(pizza.price)}</span></div>
      <p>${toppingsText}</p>
    </div>`;
}

// Front: one block per group, in the order of menuCategories.
document.getElementById("pizza-columns").innerHTML = menuCategories.map((group) => {
  const lines = group.numbers.map((number) => createPizzaLine(pizzaList.find((pizza) => pizza.number === number)));
  return `<div class="group"><h3>${translateCategory(group.id, group.name)}</h3>${lines.join("")}</div>`;
}).join("");

// Back: supplements grouped like on the paper menu.
const supplementGroups = [...new Set(extraList.map((extra) => extra.group))];
document.getElementById("extras-columns").innerHTML = supplementGroups.map((groupName) => {
  const lines = extraList
    .filter((extra) => extra.group === groupName)
    .map((extra) => `<div class="dish"><div class="dish-row"><span>${translateIngredient(extra.name)}</span><span class="dots"></span><span>${formatPrice(extra.price)}</span></div></div>`);
  return `<div class="group"><h3>${translateExtraGroup(groupName)}</h3>${lines.join("")}</div>`;
}).join("");

drawQrCodes();
