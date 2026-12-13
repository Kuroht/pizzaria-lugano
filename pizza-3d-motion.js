// Moves the 3D toppings: new ones fall and bounce, removed ones lift off and shrink.

const DROP_HEIGHT = 2.5; // how far above the pizza toppings start falling
const DROP_TIME = 700; // milliseconds
const LEAVE_TIME = 300; // milliseconds
const NO_OFFSET = { x: 0, y: 0, z: 0 };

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

  // Puts a piece at its spot at height y, moved along with the slice if it sits on it.
  function placePiece(piece, y) {
    const data = piece.userData;
    if (data.restingX === undefined) {
      data.restingX = piece.position.x;
      data.restingZ = piece.position.z;
      data.isOnSlice = slicePull ? slicePull.contains(data.restingX, data.restingZ) : false;
    }
    const offset = data.isOnSlice ? slicePull.offset : NO_OFFSET;
    piece.position.set(data.restingX + offset.x, y + offset.y, data.restingZ + offset.z);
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
