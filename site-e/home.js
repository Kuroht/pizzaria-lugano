// Home page of version E: the short menu teaser, plus a small fix for links made by extras.js.
// Needs menu-data.js, comum/site.js (createDish) and comum/extras.js loaded before this file.

// The pizzas in the teaser: the two house specials, then one or two from the other groups.
const teaserPizzaNumbers = [7, 22, 4, 9, 17, 21];

function showMenuTeaser() {
  const list = document.getElementById("menu-teaser");
  if (!list) return;
  list.innerHTML = teaserPizzaNumbers
    .map((number) => createDish(pizzaList.find((pizza) => pizza.number === number)))
    .join("");
}

// extras.js (shared by D and E) links the "nome próprio" cards to the builder in the main folder
// ("../personalizar.html"). On this version, send them to E's own builder page instead.
function useThisVersionsBuilder() {
  document.querySelectorAll('a[href^="../personalizar.html"]').forEach((link) => {
    link.setAttribute("href", link.getAttribute("href").replace("../personalizar.html", "personalizar.html"));
  });
}

showMenuTeaser();
useThisVersionsBuilder();
