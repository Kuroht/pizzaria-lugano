// The "Monte a sua pizza" page: choose a pizza, remove ingredients (free) or add extras (paid),
// and watch the toppings land on the drawn pizza.

const pizzaSelect = document.getElementById("pizza-select");
const artElement = document.getElementById("builder-art");
const ingredientOptions = document.getElementById("ingredient-options");
const extraOptions = document.getElementById("extra-options");
const priceElement = document.getElementById("builder-price");

// Start with the pizza from the link (e.g. personalizar.html?pizza=7), or the first one.
function getStartPizza() {
  const number = Number(new URLSearchParams(window.location.search).get("pizza"));
  return pizzaList.find((pizza) => pizza.number === number) || pizzaList[0];
}

let currentPizza = getStartPizza();

// Names in the page's language (see builderTranslate in builder-helpers.js).
function ingredientLabel(name) {
  return builderTranslate(window.translateIngredient, name);
}

function pizzaName(pizza) {
  return builderTranslate(window.translatePizzaName, pizza.name);
}

// "Nº 7 · Lugano" (with " · ") or "Nº 7 Lugano" (with " ").
function pizzaTitle(pizza, separator) {
  return `${builderText("numberPrefix", "Nº")} ${pizza.number}${separator}${pizzaName(pizza)}`;
}

// Reads which boxes are ticked right now.
function readChoices() {
  const keptList = [...ingredientOptions.querySelectorAll("input:checked")].map((input) => input.value);
  const removedList = currentPizza.ingredients.filter((name) => !keptList.includes(name));
  const chosenExtras = [...extraOptions.querySelectorAll("input:checked")]
    .map((input) => extraList.find((extra) => extra.name === input.value));
  return { keptList, removedList, chosenExtras: withChosenCrust(chosenExtras) };
}

// The 2D drawing always shows first. builder-3d.js sets pizza3d once the 3D pizza is ready.
let pizza3d = null;

// Makes the pizza (3D or 2D) match the ticked boxes.
function drawPizza(keptList, chosenExtras) {
  const extraNames = chosenExtras.map((extra) => extra.name);
  if (pizza3d) {
    pizza3d.update(keptList, extraNames);
  } else {
    updatePizzaSvg(artElement, keptList, extraNames);
  }
}

// Updates the price, the summary and the drawing after any change.
function updateBuilder() {
  const { keptList, removedList, chosenExtras } = readChoices();
  const total = chosenExtras.reduce((sum, extra) => sum + extra.price, currentPizza.price);

  // e.g. "Nº 7 Lugano, sem ovo, com bacon: 13,50 €" (or "No. 7 Lugano, without egg, with bacon" in English)
  const withoutWord = builderText("without", "sem");
  const withWord = builderText("with", "com");
  const changeList = removedList.map((name) => `${withoutWord} ${ingredientLabel(name)}`)
    .concat(chosenExtras.map((extra) => `${withWord} ${ingredientLabel(extra.name)}`));
  const changesText = changeList.length > 0 ? ", " + changeList.join(", ") : "";
  const summaryText = `${pizzaTitle(currentPizza, " ")}${changesText}: ${formatPrice(total)}`;
  document.getElementById("builder-summary").textContent = summaryText;

  // WhatsApp link with the order already written, to send to family or friends
  // ("this is the pizza I want"). wa.me lets the visitor pick who to send it to.
  const shareStart = builderText("shareMessageStart", "A minha pizza na Pizzaria Lugano:");
  const ordersLine = builderText("shareOrdersLine", "Encomendas: 276 325 294");
  const shareMessage = `${shareStart} ${summaryText}\n${ordersLine}`;
  document.getElementById("whatsapp-share").href = "https://wa.me/?text=" + encodeURIComponent(shareMessage);

  animatePrice(priceElement, total);
  drawPizza(keptList, chosenExtras);
}

// Shows a pizza: its name, its ingredients as ticked boxes, and a freshly drawn pizza.
function showPizza(pizza) {
  currentPizza = pizza;
  pizzaSelect.value = pizza.number;
  document.getElementById("builder-name").textContent = pizzaTitle(pizza, " · ");
  ingredientOptions.innerHTML = pizza.ingredients.map((name) => createCheckbox(name, ingredientLabel(name), true)).join("");
  extraOptions.querySelectorAll("input").forEach((input) => { input.checked = false; });
  applyCrustRules(pizza); // the crust choice is kept, except where a pizza cannot have a double crust
  // Start the new pizza empty, so all its toppings drop in again.
  if (pizza3d) {
    pizza3d.clear();
  } else {
    artElement.innerHTML = createPizzaSvg(pizza.ingredients, false);
  }
  updateBuilder();
}

// Fill the page, then react to changes.
pizzaSelect.innerHTML = pizzaList
  .map((pizza) => `<option value="${pizza.number}">${pizza.number} · ${pizzaName(pizza)}</option>`)
  .join("");
extraOptions.innerHTML = createExtrasHtml();
setupCrustOptions(updateBuilder);
showPizza(currentPizza);

pizzaSelect.addEventListener("change", () => {
  showPizza(pizzaList.find((pizza) => pizza.number === Number(pizzaSelect.value)));
});
ingredientOptions.addEventListener("change", updateBuilder);
extraOptions.addEventListener("change", updateBuilder);
startBuilder3d();
