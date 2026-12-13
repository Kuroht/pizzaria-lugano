// Behaviour shared by every page of site versions D and E:
// - the header turns solid after scrolling (it starts see-through over the big photo)
// - the "Menu" button opens and closes the links on phones
// - on the menu page: the groups, quick links and search
// Each part only runs if the page has the matching element.
// Needs menu-data.js loaded before this file.

// Header: add "is-scrolled" once the page has moved a little.
function watchHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

// Phones: the "Menu" button shows/hides the navigation links.
function setupMobileMenu() {
  const button = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!button || !nav) return;
  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    nav.classList.toggle("is-open", !isOpen);
  });
  // Close the menu after choosing a link.
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    button.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }));
}

// Turns 8.5 into "8,50 €" (Portuguese format).
function formatPrice(value) {
  return value.toFixed(2).replace(".", ",") + " €";
}

// Ingredients that make a pizza not vegetarian.
const nonVegetarianWords = [
  "fiambre", "presunto", "chouriço", "salame", "salsicha", "linguiça", "bacon", "bife",
  "hambúrguer", "frango", "atum", "anchovas", "camarão", "marisco", "lagosta",
];

function isVegetarianPizza(pizza) {
  return !pizza.ingredients.some((ingredient) => nonVegetarianWords.some((word) => ingredient.includes(word)));
}

// Translations (traducoes/idioma.js) are only loaded on some pages.
// These helpers use them when they're there, and Portuguese when they're not.
const hasTranslations = typeof translateText === "function";

function textOr(key, portuguese) {
  return hasTranslations ? translateText(key) : portuguese;
}

function ingredientText(name) {
  return hasTranslations ? translateIngredient(name) : name;
}

// One pizza in the menu. The same HTML is used by both versions; each style.css gives it its look.
function createDish(pizza) {
  const tag = isVegetarianPizza(pizza) ? `<span class="dish-tag">${textOr("vegetarianTag", "Vegetariana")}</span>` : "";
  const name = hasTranslations ? translatePizzaName(pizza.name) : pizza.name;
  const ingredients = pizza.ingredients.map(ingredientText);
  // Search works with both the Portuguese and the translated words.
  const searchText = `${pizza.number} ${pizza.name} ${name} ${pizza.ingredients.join(" ")} ${ingredients.join(" ")}`;
  return `
    <li class="dish" data-search="${searchText}">
      <span class="dish-number">${textOr("numberPrefix", "Nº")} ${pizza.number}</span>
      <div class="dish-main">
        <span class="dish-name">${name}</span>${tag}
        <p class="dish-ingredients">${ingredients.join(", ")}</p>
        <a class="dish-link" href="personalizar.html?pizza=${pizza.number}">${textOr("personalise", "Personalizar →")}</a>
      </div>
      <span class="dish-price">${formatPrice(pizza.price)}</span>
    </li>`;
}

// Group name in the page's language.
function groupName(group) {
  return hasTranslations ? translateCategory(group.id, group.name) : group.name;
}

// Menu page: one section per group, plus quick links to each group.
function showMenuGroups() {
  const groupsElement = document.getElementById("menu-groups");
  if (!groupsElement) return;

  groupsElement.innerHTML = menuCategories.map((group) => `
    <section class="menu-group" id="${group.id}">
      <h2 class="menu-group-title">${groupName(group)}</h2>
      <ul class="dish-list">
        ${group.numbers.map((number) => createDish(pizzaList.find((pizza) => pizza.number === number))).join("")}
      </ul>
    </section>`).join("");

  const links = document.getElementById("category-links");
  if (links) {
    links.innerHTML = menuCategories.map((group) => `<a href="#${group.id}">${groupName(group)}</a>`).join("");
  }
}

// Lowercase and remove accents, so typing "camarao" still finds "camarão".
function simplifyText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Menu page search: hides pizzas (and empty groups) that don't match.
function setupMenuSearch() {
  const input = document.getElementById("menu-search");
  if (!input) return;
  const emptyMessage = document.getElementById("menu-empty");

  input.addEventListener("input", () => {
    const query = simplifyText(input.value.trim());
    let visibleCount = 0;
    document.querySelectorAll(".dish").forEach((dish) => {
      const isMatch = simplifyText(dish.dataset.search).includes(query);
      dish.hidden = !isMatch;
      if (isMatch) visibleCount++;
    });
    document.querySelectorAll(".menu-group").forEach((group) => {
      group.hidden = group.querySelector(".dish:not([hidden])") === null;
    });
    if (emptyMessage) emptyMessage.hidden = visibleCount > 0;
  });
}

watchHeaderScroll();
setupMobileMenu();
showMenuGroups();
setupMenuSearch();
