// A slice that lifts out of the pizza, with cheese strings (pizza-3d-slice-strings.js) stretching
// between the slice and the rest of the pizza. On the home banner it loops by itself; on the
// builder it lifts when the "see inside" button is pressed.

const SLICE_ANGLE = Math.PI / 4; // the slice is 1/8 of the pizza
const SLICE_START_DELAY = 2.5; // seconds: let the toppings land first

// How far the lifted slice moves: outwards along its middle line, and up. The builder canvas
// is square and small, so its lift is smaller than the banner's.
// In button mode the slice is also tilted around its own straight edge (like someone holding up a
// slice to show its side), so the cut face with its layers points at the camera. Tilting makes the
// far side of the slice dive, so "up" is bigger to keep it above the board.
// The builder's slice is also made a bit taller (scaleY), because a real pizza is so thin that its
// layers cannot be read at this size.
const LOOP_LIFT = { outwards: 0.9, up: 0.5, tilt: 0, scaleY: 1 };
const BUTTON_LIFT = { outwards: 0.6, up: 0.8, tilt: -0.5, scaleY: 1.8 };
const SLICE_EDGE_AXIS = new THREE.Vector3(1, 0, 0); // the slice's straight edge at angle 0

// The timing of one loop, in seconds: lift, hold, lower, rest.
const SLICE_LIFT_TIME = 1.5;
const SLICE_HOLD_TIME = 3;
const SLICE_REST_TIME = 3;
const SLICE_LOOP_TIME = SLICE_LIFT_TIME * 2 + SLICE_HOLD_TIME + SLICE_REST_TIME;

// While the slice is lifted, the pizza turns to this angle and leans back a little (the front
// rises), so the cut face with its layers (bread, sauce, cheese) faces the camera more. Found by looking at it.
const SLICE_BEST_VIEW_ANGLE = 0.15;
const SLICE_BEST_VIEW_TILT = -0.1; // radians

// How much to turn the pizza this frame to get closer to the best view (the short way round).
function getBestViewStep(currentAngle, deltaSeconds, reduceMotion) {
  const gap = Math.atan2(Math.sin(SLICE_BEST_VIEW_ANGLE - currentAngle), Math.cos(SLICE_BEST_VIEW_ANGLE - currentAngle));
  return gap * (reduceMotion ? 1 : Math.min(deltaSeconds * 3, 1));
}

// How much to change the lean this frame: towards the best view while lifted, back to flat when lowered.
function getTiltStep(currentTilt, isLifted, deltaSeconds, reduceMotion) {
  const gap = (isLifted ? SLICE_BEST_VIEW_TILT : 0) - currentTilt;
  return gap * (reduceMotion ? 1 : Math.min(deltaSeconds * 3, 1));
}

// Starts slowly, speeds up, then slows down again.
function easeInOut(progress) {
  return progress * progress * (3 - 2 * progress);
}

// How far the slice is lifted right now: 0 = in the pizza, 1 = fully lifted.
function getLiftAmount(seconds) {
  if (seconds < SLICE_START_DELAY) return 0;
  const time = (seconds - SLICE_START_DELAY) % SLICE_LOOP_TIME;
  if (time < SLICE_LIFT_TIME) return easeInOut(time / SLICE_LIFT_TIME);
  if (time < SLICE_LIFT_TIME + SLICE_HOLD_TIME) return 1;
  if (time < SLICE_LIFT_TIME * 2 + SLICE_HOLD_TIME) {
    return 1 - easeInOut((time - SLICE_LIFT_TIME - SLICE_HOLD_TIME) / SLICE_LIFT_TIME);
  }
  return 0;
}

// pizzaGroup: the whole pizza. sliceGroup: the slice that moves.
// mode "loop": lifts and lowers by itself. mode "button": lifts only after setLifted(true).
function createSlicePull(pizzaGroup, sliceGroup, mode) {
  const middleAngle = -SLICE_ANGLE / 2;
  const reach = mode === "button" ? BUTTON_LIFT : LOOP_LIFT;
  const fullOffset = new THREE.Vector3(Math.cos(middleAngle) * reach.outwards, reach.up, Math.sin(middleAngle) * reach.outwards);
  const offset = new THREE.Vector3(); // current offset, read by pizza-3d.js to move toppings too
  const tilt = new THREE.Quaternion(); // current tilt, also used to turn the toppings on the slice
  const stretch = { y: 1 }; // current height scale, also used to place the toppings on the slice
  let currentAmount = 0;
  const strings = createCheeseStrings(pizzaGroup, { offset, tilt, stretch }, mode === "button");

  let isLifted = false;
  let buttonProgress = 0; // button mode: 0 = in the pizza, 1 = fully lifted

  function setLifted(newIsLifted) {
    isLifted = newIsLifted;
  }

  // Button mode: moves towards the wanted state over SLICE_LIFT_TIME (instantly with reduced motion).
  function updateButtonProgress(deltaSeconds, reduceMotion) {
    const step = reduceMotion ? 1 : deltaSeconds / SLICE_LIFT_TIME;
    buttonProgress = Math.min(Math.max(buttonProgress + (isLifted ? step : -step), 0), 1);
    return easeInOut(buttonProgress);
  }

  // Called every frame.
  function update(seconds, deltaSeconds, reduceMotion) {
    const liftAmount = mode === "button" ? updateButtonProgress(deltaSeconds, reduceMotion) : getLiftAmount(seconds);
    currentAmount = liftAmount;
    offset.copy(fullOffset).multiplyScalar(liftAmount);
    tilt.setFromAxisAngle(SLICE_EDGE_AXIS, reach.tilt * liftAmount);
    stretch.y = 1 + (reach.scaleY - 1) * liftAmount;
    sliceGroup.scale.y = stretch.y;
    sliceGroup.position.copy(offset);
    sliceGroup.quaternion.copy(tilt);
    strings.update();
  }

  // Is a topping at (x, z) on the slice? (Pieces right in the middle stay on the main pizza.)
  function contains(x, z) {
    if (Math.hypot(x, z) < 0.3) return false;
    const angle = Math.atan2(z, x);
    return angle >= -SLICE_ANGLE && angle <= 0;
  }

  // How far the slice is lifted right now (0 to 1).
  function getAmount() {
    return currentAmount;
  }

  return { offset, tilt, stretch, update, setLifted, contains, getAmount };
}
