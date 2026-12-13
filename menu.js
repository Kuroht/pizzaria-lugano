// Fills the pizza lists on the page with cards.
// Home page: #preview-list shows a few chosen pizzas.
// Menu page: #menu-categories shows every pizza, grouped (groups are in menu-data.js).

function findPizza(number) {
  return pizzaList.find((pizza) => pizza.number === number);
}

const previewList = document.getElementById("preview-list");
if (previewList) {
  previewList.innerHTML = previewPizzaNumbers.map(findPizza).map(createPizzaCard).join("");
}

const categoriesElement = document.getElementById("menu-categories");
if (categoriesElement) {
  // One section per group, with a heading and its pizza cards.
  categoriesElement.innerHTML = menuCategories.map((category) => `
    <section class="menu-category" id="${category.id}">
      <h2>${category.name}</h2>
      <ul class="menu-list">${category.numbers.map(findPizza).map(createPizzaCard).join("")}</ul>
    </section>`).join("");

  // Quick links at the top that jump to each group.
  document.getElementById("category-links").innerHTML = menuCategories
    .map((category) => `<a href="#${category.id}">${category.name}</a>`)
    .join("");
}
