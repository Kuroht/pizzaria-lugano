// The crust choice on the "Monte a sua pizza" page (site D and E): Normal or "massa dupla".
// The root page has no crust fieldset and keeps "massa dupla" as an ordinary extra.
// Needs extraList (menu-data.js) and the helpers in builder-helpers.js.

// RULE: these pizzas cannot have a double crust. The calzone (Nº 8) is folded closed,
// so there is no rim to make thicker. To change the rule, edit this list.
const pizzaNumbersWithoutDoubleCrust = [8];

// The extras that are a crust choice (today only "massa dupla"), from group "Massa" in menu-data.js.
function getCrustExtras() {
  return extraList.filter((extra) => extra.group === "Massa");
}

function canHaveDoubleCrust(pizza) {
  return !pizzaNumbersWithoutDoubleCrust.includes(pizza.number);
}

// One round "radio" button in the same pill look as the checkboxes. Only one crust can be picked.
function createRadio(value, label, isChecked) {
  const checked = isChecked ? "checked" : "";
  return `<label class="option"><input type="radio" name="crust" value="${value}" ${checked}> ${label}</label>`;
}

// The fieldset's contents: "Normal" (no extra cost) and each crust extra with its price.
function createCrustOptionsHtml() {
  const legend = builderText("crustLegend", "Massa");
  const normalRadio = createRadio("", builderText("crustNormal", "Normal"), true);
  const extraRadios = getCrustExtras().map((extra) => {
    const label = builderTranslate(window.translateIngredient, extra.name);
    return createRadio(extra.name, `${label} <span class="option-price">+${formatPrice(extra.price)}</span>`, false);
  });
  return `<legend>${legend}</legend>${normalRadio}${extraRadios.join("")}`;
}

// The crust extra that is chosen right now, or null (Normal, or a page without the fieldset).
function readChosenCrust() {
  const chosenInput = document.querySelector('#crust-options input[name="crust"]:checked');
  if (!chosenInput || chosenInput.value === "") return null;
  return extraList.find((extra) => extra.name === chosenInput.value) || null;
}

// Adds the chosen crust to the extras, so the price and summary count it exactly once.
function withChosenCrust(chosenExtras) {
  const crust = readChosenCrust();
  return crust ? [...chosenExtras, crust] : chosenExtras;
}

// For a pizza that cannot have it, switches the double crust choice off (a radio on D/E, a
// checkbox on the root page) and goes back to Normal.
function applyCrustRules(pizza) {
  const isAllowed = canHaveDoubleCrust(pizza);
  const crustNames = getCrustExtras().map((extra) => extra.name);
  document.querySelectorAll("#crust-options input, #extra-options input").forEach((input) => {
    if (!crustNames.includes(input.value)) return;
    input.disabled = !isAllowed;
    if (!isAllowed) input.checked = false;
  });
  const normalRadio = document.querySelector('#crust-options input[value=""]');
  if (!isAllowed && normalRadio) normalRadio.checked = true;
}

// Fills the crust fieldset (if the page has one) and redraws when the choice changes.
function setupCrustOptions(onChange) {
  const fieldset = document.getElementById("crust-options");
  if (!fieldset) return;
  fieldset.innerHTML = createCrustOptionsHtml();
  fieldset.addEventListener("change", onChange);
}
