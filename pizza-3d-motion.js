// Moves the 3D toppings: new ones fall and bounce, removed ones lift off and shrink.

const DROP_HEIGHT = 2.5; // how far above the pizza toppings start falling
const DROP_TIME = 700; // milliseconds
const LEAVE_TIME = 300; // milliseconds

// Makes falling toppings bounce when they land (a standard easing formula).
function easeOutBounce(progress) {
  if (progress < 1 / 2.75) return 7.5625 * progress * progress;
  if (progress < 2 / 2.75) return 7.5625 * (progress -= 1.5 / 2.75) * progress + 0.75;
  if (progress < 2.5 / 2.75) return 7.5625 * (progress -= 2.25 / 2.75) * progress + 0.9375;
  return 7.5625 * (progress -= 2.625 / 2.75) * progress + 0.984375;
}

// toppingsGroup holds the toppings; slicePull (or null) moves the pieces that sit on the lifted slice.
function createToppingMotion(toppingsGroup, slicePull, reduceMotion) {
  const dropTime = reduceMotion ? 1 : DROP_TIME;
  const leaveTime = reduceMotion ? 1 : LEAVE_TIME;

  // Puts a piece at its spot at height y, moved and turned along with the slice if it sits on it.
  function placePiece(piece, y) {
    const data = piece.userData;
    if (data.restingX === undefined) {
      data.restingX = piece.position.x;
      data.restingZ = piece.position.z;
      data.isOnSlice = slicePull ? slicePull.contains(data.restingX, data.restingZ) : false;
      data.baseQuaternion = piece.quaternion.clone(); // how the piece lies on the pizza
    }
    piece.position.set(data.restingX, y, data.restingZ);
    if (!data.isOnSlice) return;
    // A piece on the slice goes with it: the slice can be taller, tilted and lifted.
    piece.position.y *= slicePull.stretch.y;
    piece.position.applyQuaternion(slicePull.tilt).add(slicePull.offset);
    piece.quaternion.copy(slicePull.tilt).multiply(data.baseQuaternion);
  }

  // A topping that was unticked rises and shrinks, then is removed.
  function animateLeavingTopping(topping, now) {
    const progress = Math.min((now - topping.userData.leaveStart) / leaveTime, 1);
    topping.children.forEach((piece) => {
      placePiece(piece, piece.userData.restingY + progress * 1.2);
      piece.scale.copy(piece.userData.baseScale).multiplyScalar(Math.max(1 - progress, 0.001));
    });
    if (progress >= 1) toppingsGroup.remove(topping);
  }

  // A new topping falls from above and bounces when it lands.
  function animateFallingTopping(topping, now) {
    topping.children.forEach((piece) => {
      const progress = (now - piece.userData.dropStart) / dropTime;
      piece.visible = progress >= 0;
      const landed = easeOutBounce(Math.min(Math.max(progress, 0), 1));
      placePiece(piece, piece.userData.restingY + DROP_HEIGHT * (1 - landed));
    });
  }

  // Moves every topping piece once per frame.
  function animate(now) {
    [...toppingsGroup.children].forEach((topping) => {
      if (topping.userData.leaveStart) {
        animateLeavingTopping(topping, now);
      } else {
        animateFallingTopping(topping, now);
      }
    });
  }

  return { animate };
}

// Sauce and cheese slowly fade towards their target (1 = shown, 0 = removed).
function fadeLayers(layers, reduceMotion) {
  layers.forEach((layer) => {
    const material = layer.material;
    material.opacity += (layer.userData.targetOpacity - material.opacity) * (reduceMotion ? 1 : 0.12);
    layer.visible = material.opacity > 0.02;
  });
}

// Makes the pizza match a list of ingredients: sauce and cheese layers (and their cut-face
// stripes) show or fade, new toppings drop in one after another, removed ones lift away.
// keptList = the pizza's own ingredients still ticked.
function syncPizza(layers, toppingsGroup, keptList, extraNames) {
  layers.forEach((layer) => {
    const name = layer.userData.kind === "sauce" ? "molho de tomate" : "mozzarella";
    layer.userData.targetOpacity = keptList.includes(name) ? 1 : 0;
  });

  const wantedToppings = listToppings(keptList, extraNames);
  const wantedKeys = wantedToppings.map((topping) => topping.key);
  const now = performance.now();

  toppingsGroup.children.forEach((topping) => {
    if (topping.userData.leaveStart || wantedKeys.includes(topping.userData.key)) return;
    topping.userData.leaveStart = now;
  });

  let newCount = 0;
  wantedToppings.forEach((wanted) => {
    const alreadyThere = toppingsGroup.children.some(
      (topping) => topping.userData.key === wanted.key && !topping.userData.leaveStart
    );
    if (alreadyThere) return;
    toppingsGroup.add(createTopping3d(wanted.name, wanted.key, now + newCount * 150));
    newCount++;
  });
}
