// A small floating "Versão D · E" pill on every page of site versions D and E,
// so the family can compare both designs before choosing one.
// It opens the SAME page in the other version (menu D → menu E), keeping the language,
// the chosen pizza (?pizza=7) and the section (#visite).
// To remove it at launch: delete this file, version-switch.css and their two tags on each page.

// Which version this page belongs to, from its folder in the address ("site-d" or "site-e").
function findCurrentVersion() {
  const match = window.location.pathname.match(/\/site-([de])\//);
  return match ? match[1] : null;
}

// The same page in another version's folder, with the same ?query and #hash.
function addressInVersion(version) {
  const path = window.location.pathname.replace(/\/site-[de]\//, `/site-${version}/`);
  return path + window.location.search + window.location.hash;
}

function showVersionSwitch() {
  const currentVersion = findCurrentVersion();
  if (!currentVersion) return;

  // Uses the translations when the page has them (traducoes/idioma.js), Portuguese otherwise.
  const label = typeof translateText === "function" ? translateText("siteVersion") : "Versão";

  const pill = document.createElement("nav");
  pill.className = "version-switch";
  pill.setAttribute("aria-label", label);
  pill.innerHTML = `<span class="version-switch-label">${label}</span>` + ["d", "e"].map((version) => {
    const current = version === currentVersion ? ' aria-current="page"' : "";
    return `<a href="${addressInVersion(version)}"${current}>${version.toUpperCase()}</a>`;
  }).join("");
  document.body.appendChild(pill);

  // The #section can change while scrolling the page, so build the link again at click time.
  pill.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      link.href = addressInVersion(link.textContent.toLowerCase());
    });
  });
}

showVersionSwitch();
