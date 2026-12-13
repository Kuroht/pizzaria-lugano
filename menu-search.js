// Filters the menu cards as the visitor types: by pizza number, name or ingredient.
// Groups with no matching pizzas are hidden too.

// Lowercase and remove accents, so typing "camarao" still finds "camarão".
function normaliseText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

const searchInput = document.getElementById("menu-search");
const emptyMessage = document.getElementById("menu-empty");

searchInput.addEventListener("input", () => {
  const query = normaliseText(searchInput.value.trim());
  let visibleCount = 0;

  document.querySelectorAll(".menu-item").forEach((card) => {
    const isMatch = normaliseText(card.dataset.search).includes(query);
    card.hidden = !isMatch;
    if (isMatch) visibleCount++;
  });

  // Hide a group's heading when none of its pizzas match.
  document.querySelectorAll(".menu-category").forEach((section) => {
    section.hidden = section.querySelector(".menu-item:not([hidden])") === null;
  });

  // Show "no pizzas found" only when nothing matches.
  emptyMessage.hidden = visibleCount > 0;
});
