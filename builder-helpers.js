// Helpers for the "Monte a sua pizza" page (builder.js uses them).

// Translations (traducoes/) are only loaded on the site D and E builder pages.
// These two helpers use them when they're there, and Portuguese when they're not.
// Checkbox values always stay in Portuguese, because the pizza drawing uses those names.
function builderText(key, portugueseText) {
  return typeof translateText === "function" ? translateText(key) : portugueseText;
}

function builderTranslate(translateFunction, portugueseText) {
  return typeof translateFunction === "function" ? translateFunction(portugueseText) : portugueseText;
}

// One pill-shaped checkbox. Used for both "remove ingredient" and "add extra".
function createCheckbox(value, label, isChecked) {
  const checked = isChecked ? "checked" : "";
  return `<label class="option"><input type="checkbox" value="${value}" ${checked}> ${label}</label>`;
}

// All the extras, grouped under headings like "Queijos" or "Peixes".
function createExtrasHtml() {
  // With a crust fieldset on the page, the "Massa" group is chosen there instead (builder-crust.js).
  const hasCrustFieldset = document.getElementById("crust-options") !== null;
  const groupNames = [...new Set(extraList.map((extra) => extra.group))].filter((name) => !(hasCrustFieldset && name === "Massa"));
  return groupNames.map((groupName) => {
    const checkboxes = extraList
      .filter((extra) => extra.group === groupName)
      .map((extra) => {
        const label = builderTranslate(window.translateIngredient, extra.name);
        return createCheckbox(extra.name, `${label} <span class="option-price">+${formatPrice(extra.price)}</span>`, false);
      });
    const legend = builderTranslate(window.translateExtraGroup, groupName);
    return `<fieldset><legend>${legend}</legend>${checkboxes.join("")}</fieldset>`;
  }).join("");
}

// Counts the price up or down smoothly instead of jumping.
// Skipped when the visitor has "reduce motion" turned on.
function animatePrice(element, newValue) {
  const startValue = Number(element.dataset.value);
  element.dataset.value = newValue;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || startValue === newValue) {
    element.textContent = formatPrice(newValue);
    return;
  }

  const duration = 400; // milliseconds
  const startTime = performance.now();
  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    element.textContent = formatPrice(startValue + (newValue - startValue) * progress);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// 2D fallback (when 3D isn't possible): makes the SVG drawing match the ticked boxes.
// New toppings drop in, removed ones lift off (animations are in styles.css).
function updatePizzaSvg(container, keptList, extraNames) {
  const svg = container.querySelector(".pizza-art");
  svg.querySelector(".layer-sauce").classList.toggle("is-off", !keptList.includes("molho de tomate"));
  svg.querySelector(".layer-cheese").classList.toggle("is-off", !keptList.includes("mozzarella"));

  const wantedToppings = listToppings(keptList, extraNames);
  const wantedKeys = wantedToppings.map((topping) => topping.key);
  const toppingsGroup = svg.querySelector(".toppings");

  // Lift off toppings that were unticked, then delete them once the animation is done.
  toppingsGroup.querySelectorAll(".topping:not(.leaving)").forEach((group) => {
    if (wantedKeys.includes(group.dataset.key)) return;
    group.classList.add("leaving");
    setTimeout(() => group.remove(), 300);
  });

  // Drop in toppings that were just ticked.
  wantedToppings.forEach((topping) => {
    const alreadyThere = toppingsGroup.querySelector(`.topping[data-key="${topping.key}"]:not(.leaving)`);
    if (!alreadyThere) toppingsGroup.insertAdjacentHTML("beforeend", createToppingSvg(topping.name, topping.key, 0));
  });
}
