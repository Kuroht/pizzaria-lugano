// Fades sections in as they scroll into view.
// Visitors with "reduce motion" turned on (or old browsers) just see everything straight away.

const revealElements = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  // This class hides the sections until they appear (see styles.css).
  // It's added here, not in the HTML, so the page still works without JavaScript.
  document.documentElement.classList.add("reveal-ready");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target); // only animate once
    });
  }, { rootMargin: "0px 0px -10% 0px" });

  revealElements.forEach((element) => observer.observe(element));
}
