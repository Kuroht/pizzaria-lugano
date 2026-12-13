// A temporary tool to compare design styles on the real site (see themes.css).
// The chosen style is remembered in this browser only.
// To keep one style for good: put it on the <html> tag of each page,
// e.g. <html lang="pt-PT" data-theme="moderno">, and remove this script and its switcher.

const themeList = [
  { id: "forno", label: "Forno" },
  { id: "classico", label: "Clássico" },
  { id: "moderno", label: "Moderno" },
];

// Browser storage can be blocked (private windows, strict settings), so never let it break the page.
function readSavedTheme() {
  try {
    return localStorage.getItem("lugano-theme");
  } catch (error) {
    return null;
  }
}

function saveTheme(themeId) {
  try {
    localStorage.setItem("lugano-theme", themeId);
  } catch (error) {
    // Not saved; the style still changes for this visit.
  }
}

function applyTheme(themeId) {
  document.documentElement.dataset.theme = themeId;
  document.querySelectorAll(".theme-switcher button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.theme === themeId));
  });
}

// A style can also be chosen with the link, e.g. index.html?tema=moderno
// (handy for sending each style to someone to compare).
function readThemeFromLink() {
  const themeId = new URLSearchParams(window.location.search).get("tema");
  const isKnownTheme = themeList.some((theme) => theme.id === themeId);
  return isKnownTheme ? themeId : null;
}

// Apply the style straight away. This script is in <head>, so the page never
// flashes in the wrong style first.
applyTheme(readThemeFromLink() || readSavedTheme() || "forno");

// Add the switcher buttons once the page has loaded.
document.addEventListener("DOMContentLoaded", () => {
  const switcher = document.createElement("div");
  switcher.className = "theme-switcher";
  switcher.setAttribute("role", "group");
  switcher.setAttribute("aria-label", "Estilo do site");
  switcher.innerHTML = "<span>Estilo:</span>";

  themeList.forEach((theme) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = theme.label;
    button.dataset.theme = theme.id;
    button.addEventListener("click", () => {
      applyTheme(theme.id);
      saveTheme(theme.id);
    });
    switcher.appendChild(button);
  });

  document.body.appendChild(switcher);
  applyTheme(document.documentElement.dataset.theme);
});
