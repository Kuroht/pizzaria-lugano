// "Massa dupla" (double dough): the crust grows taller, smoothly, and everything on top rides up with it.

const DOUBLE_CRUST_STRETCH = 1.6; // how many times taller the double crust is
const CRUST_UNDERSIDE = -0.035; // lowest point of the crust profile (see pizza-3d-crust.js)

// parts: [{ crustGroup, fillingGroup }] for each part of the pizza (a slice is its own part).
// A part with no crustGroup (like the toppings) only gets lifted.
function createCrustThickness(parts) {
  let stretch = 1;
  let targetStretch = 1;

  // Stretches each crust upward from its underside (so it stays on the board), then lifts the
  // filling by the height the inner edge of the crust gained (so the cheese still meets the crust).
  function apply() {
    parts.forEach(({ crustGroup, fillingGroup }) => {
      if (crustGroup) {
        crustGroup.scale.y = stretch;
        crustGroup.position.y = -CRUST_UNDERSIDE * (stretch - 1);
      }
      fillingGroup.position.y = (CRUST_BASE_HEIGHT - CRUST_UNDERSIDE) * (stretch - 1);
    });
  }

  function setDouble(isDouble) {
    targetStretch = isDouble ? DOUBLE_CRUST_STRETCH : 1;
  }

  // Called every frame: eases towards the target (instantly with reduced motion), like the layer fades.
  function update(reduceMotion) {
    if (stretch === targetStretch) return;
    stretch += (targetStretch - stretch) * (reduceMotion ? 1 : 0.1);
    if (Math.abs(targetStretch - stretch) < 0.002) stretch = targetStretch;
    apply();
  }

  return { setDouble, update };
}
