// Home page of site version D.
// Needs menu-data.js and comum/site.js (for createDish) loaded first, and runs after comum/extras.js.

// A few pizzas from the menu, shown in the printed style. The full menu is on menu.html.
const teaserPizzaNumbers = [7, 22, 4, 17, 23, 0];

function showMenuTeaser() {
  const list = document.getElementById("menu-teaser-list");
  if (!list) return;
  list.innerHTML = teaserPizzaNumbers
    .map((number) => createDish(pizzaList.find((pizza) => pizza.number === number)))
    .join("");
}

// comum/extras.js links the "pizzas com nome próprio" cards to ../personalizar.html (the old page).
// Point every such link to this version's own builder page instead.
function useThisVersionsBuilder() {
  document.querySelectorAll('a[href^="../personalizar.html"]').forEach((link) => {
    link.setAttribute("href", link.getAttribute("href").replace("../personalizar.html", "personalizar.html"));
  });
}

showMenuTeaser();
useThisVersionsBuilder();
