// Sizes and heights shared by the parts of the 3D pizza (base, cheese, cut face, toppings).

const PIZZA_RADIUS = 1.86; // sauce and cheese reach this far from the centre
const DOUGH_RADIUS = 1.8; // the plain dough under them

// Heights above the board. Each layer sits a little higher than the one below.
const LAYER_HEIGHTS = {
  dough: 0.065,
  sauce: 0.075,
  cheese: 0.085,
  toppings: 0.086, // where toppings rest: a hair under the cheese relief, so they look pressed in
};

// How many straight pieces a round shape is cut into. A part of the pizza (a slice) gets its
// share of 64 for a whole circle, and never fewer than 8.
function angleSegmentsFor(thetaLength) {
  return Math.max(8, Math.ceil(64 * thetaLength / (Math.PI * 2)));
}
