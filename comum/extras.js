// Extra touches shared by site versions D and E (styles in extras.css):
// sections that fade in, the seal with turning text, the photo gallery, reviews,
// "pizzas com nome próprio", and a small 3D pizza loaded only when it scrolls into view.
// Needs menu-data.js, site-data.js and comum/site.js (textOr, ingredientText) loaded before this file.

const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Sections fade in while scrolling (everything below the first screen).
function revealSections() {
  if (prefersLessMotion || !("IntersectionObserver" in window)) return;
  const sections = document.querySelectorAll("body > section:not(:first-of-type), body > div.gallery-strip");
  document.documentElement.classList.add("reveal-ready");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  sections.forEach((section) => {
    section.classList.add("reveal");
    observer.observe(section);
  });
}

// The round seal: the text ring turns slowly (see extras.css), the "L" stays still.
function drawSeals() {
  const sealSvg = `
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id="seal-path" d="M100,100 m-75,0 a75,75 0 1,1 150,0 a75,75 0 1,1 -150,0"/></defs>
      <circle cx="100" cy="100" r="98" fill="#a3291c"/>
      <g class="seal-ring">
        <circle cx="100" cy="100" r="91" fill="none" stroke="#fbf8f3" stroke-width="1.2"/>
        <text font-family="Georgia, serif" font-size="15" fill="#fbf8f3">
          <textPath href="#seal-path" textLength="465" lengthAdjust="spacing">PIZZARIA · CAFÉ · LUGANO · CHAVES ·</textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="58" fill="#fbf8f3"/>
      <text x="100" y="124" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="68" fill="#a3291c">L</text>
    </svg>`;
  document.querySelectorAll("[data-seal]").forEach((element) => { element.innerHTML = sealSvg; });
}

// Clicking a gallery photo opens it big.
function setupLightbox() {
  const dialog = document.getElementById("lightbox");
  if (!dialog) return;
  const image = dialog.querySelector("img");
  document.querySelectorAll("button.g-item").forEach((button) => {
    button.addEventListener("click", () => {
      image.src = button.dataset.full;
      image.alt = button.querySelector("img").alt;
      dialog.showModal();
    });
  });
  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

// Real reviews from site-data.js. While there are none, show clear empty spaces.
function showReviews() {
  const grid = document.getElementById("review-grid");
  if (!grid) return;
  if (reviewList.length === 0) {
    grid.innerHTML = [1, 2, 3].map(() => `
      <figure class="review-card is-placeholder">
        <blockquote>${textOr("reviewPlaceholder", "Espaço para a opinião de um cliente.")}</blockquote>
        <figcaption>${textOr("reviewPlaceholderNote", "Avaliação verdadeira do TripAdvisor ou do Facebook (a acrescentar)")}</figcaption>
      </figure>`).join("");
    return;
  }
  // Real reviews: built with textContent because the words come from other websites.
  reviewList.forEach((review) => {
    const card = document.createElement("figure");
    card.className = "review-card";
    const quote = document.createElement("blockquote");
    quote.textContent = "“" + review.text + "”";
    const caption = document.createElement("figcaption");
    caption.textContent = `${review.author} · ${review.source}, ${review.date}`;
    card.append(quote, caption);
    grid.appendChild(card);
  });
}

// Cards for the pizzas with special names. The family will add each story later.
function showNamedPizzas() {
  const grid = document.getElementById("named-grid");
  if (!grid) return;
  const namedNumbers = [7, 20, 19, 12, 23];
  grid.innerHTML = namedNumbers.map((number) => {
    const pizza = pizzaList.find((item) => item.number === number);
    const name = hasTranslations ? translatePizzaName(pizza.name) : pizza.name;
    // Leave out sauce and mozzarella: every pizza has them.
    const toppings = pizza.ingredients.filter((ingredient) => ingredient !== "molho de tomate" && ingredient !== "mozzarella");
    return `
      <article class="named-card">
        <span class="number">${textOr("numberPrefix", "Nº")} ${pizza.number}</span>
        <h3>${name}</h3>
        <p>${toppings.map(ingredientText).join(", ")}</p>
        <p class="story-soon">${textOr("storySoon", "A história por trás do nome: em breve.")}</p>
        <a href="personalizar.html?pizza=${pizza.number}">${textOr("personalise", "Personalizar →")}</a>
      </article>`;
  }).join("");
}

// Loads script files one after the other (each 3D file needs the ones before it).
function loadScriptsInOrder(sources) {
  return sources.reduce((previous, source) => previous.then(() => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = source;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  })), Promise.resolve());
}

// The 3D pizza is heavy, so it only loads when its box is about to scroll into view.
// If anything fails, the photo inside the box simply stays.
function start3dPreview() {
  const container = document.getElementById("pizza-preview");
  if (!container || !("IntersectionObserver" in window)) return;

  const pizza3dFiles = [
    "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js",
    "../pizza-art.js", "../pizza-3d-textures.js", "../pizza-3d-shapes.js", "../pizza-3d-textures-toppings.js",
    "../pizza-3d-makers-meat.js", "../pizza-3d-makers-veg.js", "../pizza-3d-pieces.js", "../pizza-3d-base.js",
    "../pizza-3d-melt.js", "../pizza-3d-steam.js", "../pizza-3d-slice.js", "../pizza-3d-spin.js", "../pizza-3d.js",
  ];

  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    loadScriptsInOrder(pizza3dFiles).then(() => {
      const pizza = createPizza3d(container, { allowDrag: true, float: true });
      if (!pizza) return;
      container.classList.add("is-3d");
      pizza.update(pizzaList.find((item) => item.number === 7).ingredients, []);
    }).catch(() => { /* no internet or no WebGL: keep the photo */ });
  }, { rootMargin: "300px" });
  observer.observe(container);
}

drawSeals();
revealSections();
setupLightbox();
showReviews();
showNamedPizzas();
start3dPreview();
