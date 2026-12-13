// Home page banner only: a slice lifts out of the pizza and goes back down,
// with cheese strings stretching between the slice and the rest of the pizza.

const SLICE_ANGLE = Math.PI / 4; // the slice is 1/8 of the pizza
const SLICE_START_DELAY = 2.5; // seconds: let the toppings land first

// The timing of one loop, in seconds: lift, hold, lower, rest.
const SLICE_LIFT_TIME = 1.5;
const SLICE_HOLD_TIME = 3;
const SLICE_REST_TIME = 3;
const SLICE_LOOP_TIME = SLICE_LIFT_TIME * 2 + SLICE_HOLD_TIME + SLICE_REST_TIME;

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

// Where the cheese strings start: points along both cut edges, on top of the cheese.
function createStringAnchors() {
  const anchorList = [];
  [0, -SLICE_ANGLE].forEach((angle) => {
    [0.7, 1.2, 1.65].forEach((distance) => {
      anchorList.push(new THREE.Vector3(Math.cos(angle) * distance, 0.1, Math.sin(angle) * distance));
    });
  });
  return anchorList;
}

// pizzaGroup: the whole pizza (strings go in here). sliceGroup: the slice that moves.
function createSlicePull(pizzaGroup, sliceGroup) {
  // The slice moves outwards along its middle line, and up.
  const middleAngle = -SLICE_ANGLE / 2;
  const fullOffset = new THREE.Vector3(Math.cos(middleAngle) * 0.9, 0.5, Math.sin(middleAngle) * 0.9);
  const offset = new THREE.Vector3(); // current offset, read by pizza-3d.js to move toppings too

  // One thin cylinder per cheese string. Its shape is 1 unit tall, then stretched every frame.
  const stringGeometry = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const stringMaterial = getMaterial("#f2c260", { roughness: 0.4 });
  const anchorList = createStringAnchors();
  const stringList = anchorList.map(() => {
    const string = makeMesh(stringGeometry, stringMaterial, false);
    pizzaGroup.add(string);
    return string;
  });

  const UP = new THREE.Vector3(0, 1, 0);
  const end = new THREE.Vector3();
  const direction = new THREE.Vector3();

  // Stretches each string from its point on the pizza to the same point on the lifted slice.
  function updateStrings() {
    stringList.forEach((string, index) => {
      const start = anchorList[index];
      end.copy(start).add(offset);
      const length = start.distanceTo(end);
      string.visible = length > 0.05;
      if (!string.visible) return;

      string.position.copy(start).add(end).multiplyScalar(0.5); // halfway between
      direction.copy(end).sub(start).normalize();
      string.quaternion.setFromUnitVectors(UP, direction); // point it from start to end
      const thickness = 0.035 / (1 + length * 1.5); // thinner as it stretches
      string.scale.set(thickness, length, thickness);
    });
  }

  function update(seconds) {
    offset.copy(fullOffset).multiplyScalar(getLiftAmount(seconds));
    sliceGroup.position.copy(offset);
    updateStrings();
  }

  // Is a topping at (x, z) on the slice? (Pieces right in the middle stay on the main pizza.)
  function contains(x, z) {
    if (Math.hypot(x, z) < 0.3) return false;
    const angle = Math.atan2(z, x);
    return angle >= -SLICE_ANGLE && angle <= 0;
  }

  return { offset, update, contains };
}
