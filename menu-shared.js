// Small helpers used on more than one page (home, menu and "Monte a sua pizza").

// Turns 8.5 into "8,50 €" (Portuguese format).
function formatPrice(value) {
  return value.toFixed(2).replace(".", ",") + " €";
}

// Ingredients that make a pizza not vegetarian.
const meatAndFishWords = [
  "fiambre", "presunto", "chouriço", "salame", "salsicha", "linguiça", "bacon", "bife",
  "hambúrguer", "frango", "atum", "anchovas", "camarão", "marisco", "lagosta",
];

// True when none of the pizza's ingredients is meat or fish, so it gets a "Vegetariana" tag.
function isVegetarian(pizza) {
  return !pizza.ingredients.some((ingredient) => meatAndFishWords.some((word) => ingredient.includes(word)));
}

// One pizza card: photo (or a drawn pizza if there's no photo), name, price,
// ingredients and a link to personalise it.
function createPizzaCard(pizza) {
  let imageHtml = `<div class="menu-art">${createPizzaSvg(pizza.ingredients, true)}</div>`;
  if (pizza.photo) {
    imageHtml = `<img class="menu-photo photo-boost" src="${pizza.photo}" alt="Pizza ${pizza.name}" loading="lazy">`;
  }
  const vegetarianTag = isVegetarian(pizza) ? `<span class="tag-vegetarian">Vegetariana</span>` : "";

  return `
    <li class="menu-item" data-search="${pizza.number} ${pizza.name} ${pizza.ingredients.join(" ")}">
      ${imageHtml}
      <div class="menu-row">
        <h3><span class="menu-number">${pizza.number}</span> ${pizza.name}</h3>
        <span class="price">${formatPrice(pizza.price)}</span>
      </div>
      ${vegetarianTag}
      <p class="menu-ingredients">${pizza.ingredients.join(", ")}</p>
      <a class="card-link" href="personalizar.html?pizza=${pizza.number}">Personalizar →</a>
    </li>`;
}
