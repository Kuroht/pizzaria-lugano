// Chooses the language of the page and translates it (needs ingredientes.js and textos.js first).
// The language comes from: the link (?lang=en), then the visitor's last choice,
// then (on the online pages) the phone/computer language, otherwise Portuguese.

const LANGUAGES = [
  { code: "pt", label: "PT", name: "Português" },
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
  { code: "it", label: "IT", name: "Italiano" },
  { code: "fr", label: "FR", name: "Français" },
];

function isKnownLanguage(code) {
  return LANGUAGES.some((language) => language.code === code);
}

// Browser storage can be blocked (private windows), so never let it break the page.
function readSavedLanguage() {
  try {
    return localStorage.getItem("lugano-lang");
  } catch (error) {
    return null;
  }
}

function saveLanguage(code) {
  try {
    localStorage.setItem("lugano-lang", code);
  } catch (error) {
    // Not saved; the link still carries the language.
  }
}

// Works out the language once, when the page loads.
// Printed pages add data-no-auto-language to <html> so they start in Portuguese.
function chooseLanguage() {
  const fromLink = new URLSearchParams(window.location.search).get("lang");
  if (isKnownLanguage(fromLink)) return fromLink;

  const saved = readSavedLanguage();
  if (isKnownLanguage(saved)) return saved;

  if (!document.documentElement.hasAttribute("data-no-auto-language")) {
    const fromBrowser = (navigator.language || "pt").slice(0, 2).toLowerCase();
    if (isKnownLanguage(fromBrowser)) return fromBrowser;
  }
  return "pt";
}

const currentLanguage = chooseLanguage();

// "{pizzaCount}" in a text becomes the number of pizzas in menu-data.js,
// so "24 pizzas" stays right when pizzas are added or removed.
// Pages without menu-data.js keep the text as it is (none of them use {pizzaCount}).
function fillInPizzaCount(text) {
  if (typeof pizzaList === "undefined") return text;
  return text.replaceAll("{pizzaCount}", pizzaList.length);
}

// A fixed text by its key (see textos.js). Falls back to Portuguese if a translation is missing.
function translateText(key) {
  const entry = textTranslations[key];
  if (!entry) return key;
  return fillInPizzaCount(entry[currentLanguage] || entry.pt);
}

// Things from menu-data.js. Portuguese (or anything not in the lists) stays as it is.
function translateFromList(list, key, fallback) {
  if (currentLanguage === "pt" || !list[key]) return fallback;
  return list[key][currentLanguage] || fallback;
}

function translateIngredient(name) {
  return translateFromList(ingredientTranslations, name, name);
}

function translateCategory(id, portugueseName) {
  return translateFromList(categoryTranslations, id, portugueseName);
}

function translateExtraGroup(name) {
  return translateFromList(extraGroupTranslations, name, name);
}

function translatePizzaName(name) {
  return translateFromList(pizzaNameTranslations, name, name);
}

// Translates every element marked in the HTML:
//   data-i18n="key"             → its text
//   data-i18n-html="key"        → its content, which may include <strong> or <br> (our own texts only)
//   data-i18n-placeholder="key" → the hint inside a search box
//   data-i18n-alt="key"         → the description of an image
//   data-i18n-aria-label="key"  → the name a screen reader reads out
function applyPageTranslations() {
  document.documentElement.lang = currentLanguage === "pt" ? "pt-PT" : currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translateText(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    element.innerHTML = translateText(element.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = translateText(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
    element.alt = translateText(element.dataset.i18nAlt);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", translateText(element.dataset.i18nAriaLabel));
  });
}

// Fills every element with class "language-switcher" with PT · EN · ES · IT · FR links.
// Choosing one reloads the page in that language (simple, and every part updates).
function showLanguageSwitchers() {
  document.querySelectorAll(".language-switcher").forEach((container) => {
    container.setAttribute("role", "navigation");
    container.setAttribute("aria-label", "Idioma / Language");
    container.innerHTML = LANGUAGES.map((language) => {
      const current = language.code === currentLanguage ? ' aria-current="true"' : "";
      return `<a href="?lang=${language.code}" lang="${language.code}" title="${language.name}" data-language="${language.code}"${current}>${language.label}</a>`;
    }).join("");
    container.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => saveLanguage(link.dataset.language));
    });
  });
}

applyPageTranslations();
showLanguageSwitchers();
